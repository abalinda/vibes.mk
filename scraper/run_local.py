import os
import time
import schedule
import threading
import sys
from http.server import HTTPServer, BaseHTTPRequestHandler
from datetime import datetime
from scraper_local import process_feeds
from blog_reviewer import blog_review_loop

# Force unbuffered output so `docker logs` shows it immediately
sys.stdout.reconfigure(line_buffering=True)
sys.stderr.reconfigure(line_buffering=True)

# Configuration
MINUTES_BETWEEN_RUNS = 15


# The health page fails when no run has succeeded for this long (Docker shows "unhealthy").
UNHEALTHY_AFTER_S = 60 * 60
# Docker does not restart an unhealthy container, so exit if a run hangs: compose restarts it.
RESTART_AFTER_S = 90 * 60

last_finished = last_ok = time.time()


class SimpleHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        minutes = int((time.time() - last_ok) // 60)
        healthy = time.time() - last_ok < UNHEALTHY_AFTER_S
        self.send_response(200 if healthy else 503)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.end_headers()
        self.wfile.write(f"{'ok' if healthy else 'failing'}: last good run {minutes} min ago\n".encode())

    # Mute access logs to keep the console clean
    def log_message(self, format, *args):
        pass


def start_server():
    try:
        server = HTTPServer(('0.0.0.0', 7860), SimpleHandler)
        print("✅ Web server started on port 7860", flush=True)
        server.serve_forever()
    except Exception as e:
        print(f"❌ Failed to start web server: {e}", flush=True)


def watchdog():
    while True:
        time.sleep(60)
        if time.time() - last_finished > RESTART_AFTER_S:
            print("🔥 No run has finished in 90 minutes; exiting so Docker restarts the scraper.", flush=True)
            os._exit(1)


def job():
    global last_finished, last_ok
    print(f"\n⏰ Starting scheduled run at {datetime.now()}", flush=True)
    try:
        ok = process_feeds()
        if ok:
            last_ok = time.time()
        print(f"{'✅ Scraper run completed' if ok else '⚠️ Scraper run failed'} at {datetime.now()}", flush=True)
    except Exception as e:
        print(f"🔥 Critical Failure in run loop: {e}", flush=True)
        import traceback
        traceback.print_exc()
    last_finished = time.time()
    print("💤 Sleeping until next cycle...\n", flush=True)


def run_daemon():
    print("=" * 60, flush=True)
    print("🤖 Vibes.mk Scraper Daemon Starting...", flush=True)
    print(f"🔄 Schedule: Every {MINUTES_BETWEEN_RUNS} minutes", flush=True)
    print("=" * 60, flush=True)

    # 1. Health page and watchdog
    server_thread = threading.Thread(target=start_server, daemon=True)
    server_thread.start()
    threading.Thread(target=watchdog, daemon=True).start()

    # 1b. Admin blog reviews run on their own thread so they never wait on a scrape.
    threading.Thread(target=blog_review_loop, daemon=True).start()

    # 2. Run scraper immediately on startup
    job()

    # 3. Schedule future runs
    schedule.every(MINUTES_BETWEEN_RUNS).minutes.do(job)
    print(f"📅 Scheduled to run every {MINUTES_BETWEEN_RUNS} minutes", flush=True)

    # 4. Keep the main process alive
    while True:
        schedule.run_pending()
        time.sleep(1)


if __name__ == "__main__":
    run_daemon()
