"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import posthog from "posthog-js";
import { searchPosts, type SearchResult } from "@/app/actions/search";
import { CATEGORY_LABELS, isCategory, type Category } from "@/lib/categories";
import { editionDate } from "@/lib/edition";
import { buildHighlightRegex } from "@/lib/transliterate";
import { ArticleLink } from "./article-link";

function SearchForm({ category, close }: { category: Category | null; close: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [response, setResponse] = useState<{ term: string; items: SearchResult[] | null }>();
  const term = query.trim();
  const searchable = term.length >= 2;
  const ready = response?.term === term;
  const highlight = buildHighlightRegex(term);

  useEffect(() => {
    if (!searchable) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      const items = await searchPosts({ query: term, category, limit: 6 }).catch(() => null);
      if (!cancelled) setResponse({ term, items });
    }, 300);
    return () => {
      clearTimeout(timer);
      cancelled = true;
    };
  }, [category, searchable, term]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!searchable) return;
    const params = new URLSearchParams({ q: term });
    if (category) params.set("category", category);
    posthog.capture("search", {
      query: term, query_length: term.length, results_count: ready ? response?.items?.length : undefined, source: "nav",
    });
    close();
    router.push(`/all?${params}`);
  };

  return (
    <div className="p-4 sm:p-6">
      <form onSubmit={submit} role="search">
        <div className="mb-3 flex items-center justify-between gap-2">
          <label htmlFor="nav-query" className="font-serif text-2xl font-bold">
            {category ? `Пребарај во „${CATEGORY_LABELS[category]}“` : "Пребарај вести"}
          </label>
          <button type="button" className="min-h-11 text-sm font-semibold underline underline-offset-4" onClick={close}>Затвори</button>
        </div>
        <input
          id="nav-query"
          type="search"
          autoComplete="off"
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder="На кирилица или латиница"
          className="h-12 w-full border border-ink bg-surface px-3 placeholder:text-muted focus:ring-2 focus:ring-accent focus:outline-none"
        />
        {searchable && (
          <button type="submit" className="mt-3 min-h-11 w-full bg-ink px-3 py-2 text-sm font-semibold text-paper hover:bg-accent hover:text-black">
            Сите резултати во архивата
          </button>
        )}
      </form>
      <p role="status" className="mt-3 text-sm text-muted">
        {!searchable ? "Внеси најмалку два знака." : !ready ? "Пребаруваме…"
          : !response?.items ? "Пребарувањето не успеа. Пробај повторно."
          : !response.items.length ? "Нема резултати." : "Предлози"}
      </p>
      {searchable && ready && response?.items?.map(item => {
        const date = Date.parse(item.published_at || item.scraped_at || "");
        const words = highlight ? item.title.split(highlight) : [item.title];
        return (
          <ArticleLink key={item.id} post={item} feed="search" className="group mt-3 block border-t border-ink/20 pt-3">
            <span className="flex flex-wrap gap-x-3 text-sm text-muted">
              {item.source && item.source !== "Blog" && <span>{item.source}</span>}
              {isCategory(item.category) && <span>{CATEGORY_LABELS[item.category]}</span>}
              {Number.isFinite(date) && <span>{editionDate(date).short}</span>}
            </span>
            <span className="mt-1 block font-serif text-xl leading-tight font-bold group-hover:underline">
              {words.map((word, i) => i % 2 ? <mark key={i} className="bg-accent text-black">{word}</mark> : word)}
            </span>
          </ArticleLink>
        );
      })}
    </div>
  );
}

export function NavSearch() {
  const path = usePathname();
  const category = useSearchParams().get("category");
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  const start = () => {
    const archive = document.getElementById("archive-query");
    if (archive) {
      archive.focus();
      archive.scrollIntoView({ block: "center" });
      return;
    }
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    dialog.current?.showModal();
    dialog.current?.querySelector("input")?.focus();
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-label="Пребарај вести"
        aria-haspopup={path === "/all" ? undefined : "dialog"}
        onClick={start}
        className="grid size-11 place-items-center hover:bg-ink/5"
      >
        <svg aria-hidden="true" className="size-[21px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
          <circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" />
        </svg>
      </button>
      {open && (
        <dialog
          aria-label="Пребарај вести"
          ref={dialog}
          onClose={() => setOpen(false)}
          onClick={event => {
            if (event.target === dialog.current || (event.target as Element).closest("a")) dialog.current?.close();
          }}
          className="fixed inset-x-0 top-[8dvh] mx-auto max-h-[84dvh] w-[min(36rem,92vw)] overflow-y-auto overscroll-contain border border-ink bg-paper font-sans text-ink shadow-[8px_8px_0_var(--shadow-strong)] backdrop:bg-black/50"
        >
          <SearchForm category={path === "/" && isCategory(category) ? category : null} close={() => dialog.current?.close()} />
        </dialog>
      )}
    </>
  );
}
