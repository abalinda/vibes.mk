'use server';

import { db } from "@/lib/db";
import { buildSearchVariants, searchWords } from "@/lib/transliterate";

const WEIGHTS = {
  title: 100,
  teaser: 20,
  source: 5,
  summary: 1
};

const MIN_SEARCH_LENGTH = 2;
const MAX_RESULTS = 200;

// D1 rejects LIKE patterns longer than 50 bytes (about 24 Cyrillic letters), so longer
// terms use instr(). lower() only affects Latin letters in SQLite, which gives instr()
// the same matching as LIKE: Latin ignores case, Cyrillic does not.
const MAX_LIKE_BYTES = 50;
const matcher = (variant: string) => {
  const pattern = `%${variant.replace(/[\\%_]/g, "\\$&")}%`;
  return new TextEncoder().encode(pattern).length <= MAX_LIKE_BYTES
    ? { clause: (column: string, p: string) => `${column} LIKE ${p} ESCAPE '\\'`, arg: pattern }
    : { clause: (column: string, p: string) => `instr(lower(${column}), lower(${p})) > 0`, arg: variant };
};

export type SearchResult = {
  id: number;
  title: string;
  category: string | null;
  source: string | null;
  published_at: string | null;
  scraped_at: string | null;
  teaser: string | null;
  summary: string | null;
  image_url: string | null;
  link: string | null;
  relevance: number;
};

export type SearchRequest = {
  query: string;
  limit?: number;
  category?: string | null;
  fromDate?: string | null;
  toDate?: string | null;
};

export async function searchPosts(input: SearchRequest): Promise<SearchResult[]> {
  const {
    query,
    limit = 20,
    category = null,
    fromDate = null,
    toDate = null,
  } = input;

  const normalizedQuery = String(query ?? "").trim().slice(0, 200);
  if (normalizedQuery.length < MIN_SEARCH_LENGTH) return [];

  // Each word must appear somewhere in the post, in any script and letter case.
  // 8 words x 9 variants + 4 filters stays under D1's 100 bound parameters.
  const terms = searchWords(normalizedQuery).slice(0, 8);
  if (terms.length === 0) return [];
  const args: (string | number)[] = [];
  const bind = (value: string | number) => `?${args.push(value)}`;
  const words = terms.map((word) =>
    buildSearchVariants(word).map((variant) => {
      const { clause, arg } = matcher(variant);
      const param = bind(arg);
      return (column: string) => clause(column, param);
    }),
  );
  const columns = Object.keys(WEIGHTS) as (keyof typeof WEIGHTS)[];
  const inColumn = (word: (typeof words)[number], column: string) => `(${word.map((m) => m(column)).join(" OR ")})`;

  const relevance = columns
    .map((c) => `(CASE WHEN ${words.map((w) => inColumn(w, c)).join(" AND ")} THEN ${WEIGHTS[c]} ELSE 0 END)`)
    .join(" + ");
  const where = words.map((w) => `(${columns.map((c) => inColumn(w, c)).join(" OR ")})`);
  if (category) where.push(`category = ${bind(category)}`);
  if (fromDate) where.push(`date(published_at) >= ${bind(fromDate)}`);
  if (toDate) where.push(`date(published_at) <= ${bind(toDate)}`);

  const sql = `
    SELECT id, title, category, source, published_at, scraped_at, teaser, summary, image_url, link,
      (${relevance}) AS relevance
    FROM posts
    WHERE ${where.join(" AND ")}
    ORDER BY relevance DESC, COALESCE(published_at, scraped_at) DESC
    LIMIT ${bind(Math.min(Math.max(Math.trunc(Number(limit)) || 20, 1), MAX_RESULTS))}
  `;

  // Errors reach the caller, so an outage doesn't look like "no results".
  const result = await db.execute({ sql, args });

  return result.rows.map((row) => {
    const r = row as Record<string, unknown>;
    return {
      id: Number(r.id),
      title: String(r.title ?? ""),
      category: (r.category as string | null) ?? null,
      source: (r.source as string | null) ?? null,
      published_at: (r.published_at as string | null) ?? null,
      scraped_at: (r.scraped_at as string | null) ?? null,
      teaser: (r.teaser as string | null) ?? null,
      summary: (r.summary as string | null) ?? null,
      image_url: (r.image_url as string | null) ?? null,
      link: (r.link as string | null) ?? null,
      relevance: Number(r.relevance ?? 0),
    };
  });
}
