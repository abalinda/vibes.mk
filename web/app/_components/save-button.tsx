"use client";

import { useState } from "react";
import { SignedIn, SignedOut, SignInButton } from "@clerk/nextjs";
import posthog from "posthog-js";
import { toggleBookmark } from "@/app/actions/bookmarks";

export function BookmarkIcon({ filled = false }: { filled?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[19px]" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M18 3H6v18l6-4 6 4z" />
    </svg>
  );
}

export function SaveButton({
  postId,
  saved,
  pending = false,
  onToggled,
  context,
  category = null,
  source = null,
  title,
  variant = "card",
}: {
  postId: number;
  saved: boolean;
  pending?: boolean;
  onToggled?: (saved: boolean) => void;
  context: string;
  category?: string | null;
  source?: string | null;
  title?: string;
  variant?: "card" | "inline";
}) {
  const [isSaved, setIsSaved] = useState(saved);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const toggle = async (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (busy || pending) return;
    setBusy(true);
    setFailed(false);
    const previous = isSaved;
    setIsSaved(!previous);
    try {
      const result = await toggleBookmark(postId);
      if (!result) throw new Error("Bookmark unavailable");
      setIsSaved(result.saved);
      onToggled?.(result.saved);
      posthog.capture("article_save", { post_id: postId, category, source, feed: context, saved: result.saved });
    } catch {
      setIsSaved(previous);
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  const style = variant === "inline"
    ? "grid size-11 shrink-0 place-items-center text-ink hover:bg-ink/5 focus-visible:outline-2"
    : `flex h-9 w-9 items-center justify-center rounded-full border border-line shadow-[3px_3px_0_var(--shadow)] transition-all hover:-translate-y-0.5 ${
        isSaved ? "bg-accent text-black" : "bg-surface/90 text-ink hover:bg-ink hover:text-paper"
      }`;
  const subject = title ? ` · ${title}` : "";
  const signInLabel = category === "Blog" ? "Најави се за да го зачуваш написот" : "Најави се за да ја зачуваш веста";

  return (
    <>
      {variant === "inline" && (
        <SignedOut>
          <SignInButton mode="modal">
            <button type="button" aria-label={signInLabel + subject} title={signInLabel} className={style}>
              <BookmarkIcon />
            </button>
          </SignInButton>
        </SignedOut>
      )}
      <SignedIn>
        <button
          type="button"
          onClick={toggle}
          disabled={pending}
          aria-busy={busy}
          aria-pressed={isSaved}
          aria-label={`Зачувај за подоцна${subject}`}
          title={isSaved ? "Отстрани од зачуваните" : "Зачувај за подоцна"}
          className={style}
        >
          <BookmarkIcon filled={isSaved} />
        </button>
        {failed && (
          <span role="alert" className="absolute top-full right-0 z-20 w-48 border border-line bg-surface p-3 text-sm text-ink shadow-[4px_4px_0_var(--shadow)]">
            Промената не е зачувана. Пробај повторно.
          </span>
        )}
      </SignedIn>
    </>
  );
}
