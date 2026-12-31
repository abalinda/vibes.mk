/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Metadata } from "next";
import { Suspense } from "react";
import { SignInButton } from "@clerk/nextjs";
import { resolveUserId } from "@/lib/dev-user";
import { db } from "@/lib/db";
import { rankPosts, profileShares, FEED_FETCH_LIMIT } from "@/lib/personalization";
import { getPreferences } from "@/app/actions/preferences";
import { CategoryNav, NavBar } from "../_components/navigation";
import { VibeProfile } from "../_components/vibe-profile";
import { LatestFeed } from "../najnovo/latest-feed";
import { VibeWizard } from "./vibe-wizard";

export const metadata: Metadata = {
  title: "Твои Вести | Vibes",
  description: "Вести подредени според категориите што ги избираш и написите што ги читаш.",
  alternates: { canonical: "/tvoi-vesti" },
};

// Per-user page: never cached/ISR (Global Constraints).
export const dynamic = "force-dynamic";

const NavFallback = () => (
  <div className="sticky top-0 z-40 border-b border-line bg-paper py-3 px-4 md:px-8">
    <div className="w-full max-w-[1400px] mx-auto h-11" />
  </div>
);

const SignedOutPitch = () => (
  <div className="max-w-xl mx-auto text-center border-2 border-dashed border-line-soft rounded-xl bg-surface-2 px-6 py-16">
    <p className="text-sm text-neutral-600 mb-6 max-w-sm mx-auto">
      Управувај со твоите вести, сочувај написи и добиј персонализирани вибрации.
      Најави се за да ги избереш твоите категории.
    </p>
    <SignInButton mode="modal">
      <button className="inline-flex items-center gap-3 border border-line bg-accent text-black px-6 py-3 text-[11px] font-black uppercase tracking-[0.3em] shadow-[6px_6px_0_var(--shadow)] transition-all hover:-translate-y-0.5 hover:shadow-[10px_10px_0_var(--shadow)]">
        Најава <span aria-hidden>→</span>
      </button>
    </SignInButton>
  </div>
);

export default async function ForYouPage({
  searchParams,
}: {
  searchParams: Promise<{ izberi?: string }>;
}) {
  const { izberi } = await searchParams;
  const userId = await resolveUserId();

  let body: React.ReactNode;

  if (!userId) {
    body = <SignedOutPitch />;
  } else {
    const prefs = await getPreferences(); // null only on error
    const jars = prefs?.jars ?? [];
    // Clicks create jars too, so only picked ones mean the wizard was completed.
    const hasPicked = jars.some((j) => j.picked);
    // After a read error show the plain feed: saving the wizard would reset what was learned.
    const showWizard = prefs !== null && (izberi === "1" || !hasPicked);

    if (showWizard) {
      body = (
        <VibeWizard
          initialPicked={jars.filter((j) => j.picked).map((j) => j.category)}
          isRepick={hasPicked}
        />
      );
    } else {
      const result = await db.execute({
        sql: `SELECT * FROM posts ORDER BY scraped_at DESC LIMIT ${FEED_FETCH_LIMIT}`,
        args: [],
      });
      const posts: any[] = JSON.parse(JSON.stringify(result.rows));

      const nowIso = new Date().toISOString();
      // Ranking must never take the page down: fall back to newest-first.
      let ranked = posts;
      try {
        ranked = rankPosts(posts, jars, nowIso);
      } catch (err) {
        console.error("rankPosts failed, falling back to recency:", err);
      }

      body = (
        <div className="flex flex-col gap-8">
          <VibeProfile shares={profileShares(jars, nowIso)} defaultCollapsed />
          {ranked.length === 0 ? (
            <p className="text-center text-sm text-neutral-500 py-16">
              Нема вести во моментот. Провери повторно за неколку минути.
            </p>
          ) : (
            <LatestFeed posts={ranked} feed="tvoi-vesti" />
          )}
        </div>
      );
    }
  }

  return (
    <main className="min-h-screen bg-paper text-ink pb-20">
      <Suspense fallback={<NavFallback />}>
        <NavBar />
      </Suspense>
      <CategoryNav activeCategory="ForYou" />
      <div className="max-w-[1300px] mx-auto px-5 md:px-10 pt-8">
        <header className="mb-10 pb-6 border-b border-line">
          <h1 className="text-center font-serif text-4xl md:text-5xl font-black leading-tight mb-2">
            Твои Вести
          </h1>
          <p className="text-center text-[11px] font-mono uppercase tracking-[0.26em] text-muted">
            Вести подредени според твојот вајб
          </p>
        </header>
        {body}
      </div>
    </main>
  );
}
