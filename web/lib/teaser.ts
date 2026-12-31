// Compact feed teasers and the homepage summary. See DESIGN_SYSTEM.md §4.

type TeaserSource = { title?: string | null; teaser?: string | null; summary?: string | null };

const stripHtml = (value: string) => value.replace(/<[^>]*>/g, "");

/**
 * Canonical teaser text: prefer the curated teaser, else a trimmed plain-text
 * summary. Always UPPERCASE — the brand's mono teaser is force-uppercased.
 */
export function getTeaserText(post: TeaserSource | null | undefined): string {
  const rawTeaser = post?.teaser?.trim();
  if (rawTeaser) return rawTeaser.toUpperCase();

  const summaryFallback = post?.summary ? stripHtml(post.summary).substring(0, 140).trim() : "";
  return summaryFallback ? summaryFallback.toUpperCase() : "";
}

// Teasers are often an uppercase or truncated copy of the headline.
// Prefer the summary and omit the deck when there is no additional context.
export function getStandfirstText(post: TeaserSource | null | undefined): string {
  const normalize = (s: string) => s.toLocaleLowerCase("mk").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const title = normalize(post?.title ?? "");
  for (const value of [post?.summary, post?.teaser]) {
    if (!value) continue;
    // RSS summaries can end with a WordPress attribution and a second headline.
    const text = stripHtml(value)
      .replace(/\s+/g, " ")
      .replace(/\s*The post\s+.*?\s+appeared first on\b.*$/iu, "")
      .replace(/([.…!?])\s*The post\s+.*$/u, "$1")
      .replace(/\.{3,}$/, "…")
      .trim();
    const normalized = normalize(text);
    if (!normalized || title.startsWith(normalized) || (title && normalized.startsWith(title))) continue;
    if (text === text.toLocaleUpperCase("mk")) continue;
    if (text.length <= 250) return text;
    const excerpt = text.slice(0, 250);
    const sentence = excerpt.match(/^.{60,}[.!?](?=\s)/u);
    return sentence?.[0] ?? excerpt.replace(/\s+\S*$/, "").replace(/[,;:.…]+$/, "") + "…";
  }
  return "";
}

/**
 * Shared teaser type recipe — UPPERCASE mono, muted, with restrained tracking.
 * Cyrillic at small sizes loses legibility past ~0.12em, so tracking is capped
 * here (down from the old 0.15–0.3em spread). `text-muted` is theme-aware, so
 * teasers no longer use fixed dark neutrals that vanished in dark mode.
 * Compose with a size + line-clamp per context.
 */
export const TEASER_CLASS = "font-mono uppercase tracking-[0.12em] leading-relaxed text-muted";

// Short labels on compact feed cards. Set tracking per label.
export const KICKER_CLASS = "font-mono uppercase text-muted";

/**
 * The editorial standfirst/deck recipe — the serif display face, used
 * for the hero's lead line (primary tier only). Compose with a size per context.
 */
export const DECK_CLASS = "font-serif leading-[1.38] text-ink";
