'use client';

import { useEffect } from "react";

const RELOAD_AFTER_MS = 30 * 60 * 1000;

export function PwaInstaller() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("serviceWorker" in navigator)) return;
    if (window.location.protocol !== "https:" && window.location.hostname !== "localhost") return;

    const registerServiceWorker = async () => {
      try {
        const registration = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
        registration.update?.();
      } catch (error) {
        console.error("Service worker registration failed", error);
      }
    };

    registerServiceWorker();
  }, []);

  // An installed app has no reload button and can sit in memory for days.
  useEffect(() => {
    let hiddenAt = 0;
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        hiddenAt = Date.now();
        return;
      }
      const isStale = hiddenAt > 0 && Date.now() - hiddenAt > RELOAD_AFTER_MS;
      const isInstalled = window.matchMedia("(display-mode: standalone)").matches;
      const isReadingOrEditing = /^\/(admin|blog)\b/.test(window.location.pathname);
      if (isStale && isInstalled && navigator.onLine && !isReadingOrEditing) window.location.reload();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  return null;
}
