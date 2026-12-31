'use client';

import { useState } from "react";
import { ArticleLink } from "../_components/article-link";
import { toggleBookmark, type SavedPost } from "@/app/actions/bookmarks";
import { CATEGORY_LABELS } from "@/lib/categories";

// «Зачувано»: the user's bookmarks with inline unsave. Client component so
// rows can be removed optimistically.
export function SavedList({ initial }: { initial: SavedPost[] }) {
  const [items, setItems] = useState(initial);

  const [failed, setFailed] = useState(false);
  const unsave = async (postId: number) => {
    const index = items.findIndex(p => p.id === postId);
    const removed = items[index];
    setFailed(false);
    setItems((prev) => prev.filter((p) => p.id !== postId)); // optimistic
    const result = await toggleBookmark(postId).catch(() => null);
    // toggleBookmark returns { saved: false } on successful unsave; anything
    // else means it failed (null) or unexpectedly re-saved — restore the row.
    if (removed && (result === null || result.saved)) {
      setItems((prev) => [...prev.slice(0, index), removed, ...prev.slice(index)]);
      setFailed(true);
    }
  };

  if (items.length === 0) {
    return (
      <p className="border-y border-ink/20 py-8 text-center text-muted">
        Сѐ уште немаш зачувани вести. Избери ја ознаката за зачувување до насловот.
      </p>
    );
  }

  return (
    <>
      {failed && <p role="alert" className="mb-3">Промената не е зачувана. Пробај повторно.</p>}
      <ul className="flex flex-col divide-y divide-ink/20 border-y border-ink">
        {items.map((post) => (
          <li key={post.id} className="flex flex-wrap items-center gap-3 py-4">
            <div className="min-w-0 flex-1">
              <ArticleLink post={post} feed="profile" className="group block">
                <span className="block font-serif text-xl leading-tight font-bold text-ink group-hover:underline">
                  {post.title}
                </span>
              </ArticleLink>
              <span className="mt-2 block text-sm text-muted">
                {(post.category && CATEGORY_LABELS[post.category as keyof typeof CATEGORY_LABELS]) ?? post.category ?? "Вести"}
                {post.source && post.source !== 'Blog' ? ` · ${post.source}` : ""}
              </span>
            </div>
            <button
              type="button"
              onClick={() => unsave(post.id)}
              aria-label={`Отстрани од зачуваните · ${post.title}`}
              className="min-h-11 shrink-0 px-1 text-sm font-medium underline underline-offset-4 hover:text-link"
            >
              Отстрани
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
