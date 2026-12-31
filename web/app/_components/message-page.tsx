import { Suspense, type ReactNode } from "react";
import { CategoryNav, NavBar } from "./navigation";
import { RayBurst } from "./ray-burst";

export const PRIMARY_BUTTON =
  "px-5 py-3 rounded-xl border border-line bg-ink text-paper text-xs font-bold uppercase tracking-[0.25em] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[10px_12px_0_var(--shadow-strong)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ink)]";
export const GHOST_BUTTON =
  "px-5 py-3 rounded-xl border border-line/50 bg-surface text-ink text-xs font-bold uppercase tracking-[0.25em] transition-all hover:border-line hover:bg-accent hover:text-black hover:-translate-y-0.5 hover:shadow-[8px_10px_0_var(--shadow)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ink)]";

/** Full-page message (error, not found) with the site navigation around it. */
export const MessagePage = ({ title, text, children }: { title: string; text: string; children: ReactNode }) => (
  <main className="min-h-screen bg-paper text-ink pb-20">
    <Suspense fallback={<div className="h-[69px] border-b border-line bg-paper" />}>
      <NavBar />
    </Suspense>
    <CategoryNav activeCategory="none" />
    <div className="max-w-xl mx-auto px-5 pt-20 text-center">
      <RayBurst className="mx-auto mb-6 h-8 w-8 text-neutral-300 dark:text-neutral-600" />
      <h1 className="font-serif text-4xl md:text-5xl font-black leading-tight mb-4">{title}</h1>
      <p className="font-sans text-base text-muted mb-8">{text}</p>
      <div className="flex flex-wrap justify-center gap-3">{children}</div>
    </div>
  </main>
);
