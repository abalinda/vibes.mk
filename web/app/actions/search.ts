'use server';

import { db } from "@/lib/db";
import { buildSearchVariants } from "@/lib/transliterate";

const WEIGHTS = {
  title: 100,
  teaser: 20,
  source: 5,
  summary: 1
};

const MIN_SEARCH_LENGTH = 2;

// D1 rejects LIKE patterns longer than 50 bytes (about 24 Cyrillic letters), so longer
// terms use instr(). lower() only affects Latin letters in SQLite, which gives instr()
// the same matching as LIKE: Latin ignores case, Cyrillic does not.
const MAX_LIKE_BYTES = 50;
const matcher = (variant: string) => {
  const pattern = `%${variant}%`;
  return new TextEncoder().encode(pattern).length <= MAX_LIKE_BYTES
    ? { clause: (column: string) => `${column} LIKE ?`, arg: pattern }
    : { clause: (column: string) => `instr(lower(${column}), lower(?)) > 0`, arg: variant };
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

  const normalizedQuery = (query ?? "").trim();
  if (normalizedQuery.length < MIN_SEARCH_LENGTH) return [];

  const variants = buildSearchVariants(normalizedQuery);
  if (variants.length === 0) return [];

  const args: (string | number)[] = [];
  const whereConditions: string[] = [];
  const scoreCases: string[] = [];

  // --- CHANGED LOGIC HERE ---
  // We removed LOWER(). We now rely on the variants having the correct casing.
  // SQLite LIKE is case-sensitive for Unicode, so 'Македонија' matches 'Македонија'
  
  variants.forEach((variant) => {
    const { clause, arg } = matcher(variant);

    // RELEVANCE SCORE
    // We check exact case matches against the DB
    scoreCases.push(`(CASE WHEN ${clause("title")} THEN ${WEIGHTS.title} ELSE 0 END)`);
    args.push(arg);
    
    scoreCases.push(`(CASE WHEN ${clause("teaser")} THEN ${WEIGHTS.teaser} ELSE 0 END)`);
    args.push(arg);
    
    scoreCases.push(`(CASE WHEN ${clause("source")} THEN ${WEIGHTS.source} ELSE 0 END)`);
    args.push(arg);

    scoreCases.push(`(CASE WHEN ${clause("summary")} THEN ${WEIGHTS.summary} ELSE 0 END)`);
    args.push(arg);
  });

  const relevanceClause = `(${scoreCases.join(" + ")}) as relevance`;

  // FILTERING
  const orConditions: string[] = [];
  variants.forEach((variant) => {
    const { clause, arg } = matcher(variant);

    // Check main fields without LOWER()
    orConditions.push(clause("title"));
    args.push(arg);
    orConditions.push(clause("teaser"));
    args.push(arg);
    orConditions.push(clause("summary"));
    args.push(arg);
    orConditions.push(clause("source"));
    args.push(arg);
  });
  
  whereConditions.push(`(${orConditions.join(" OR ")})`);

  if (category) {
    whereConditions.push("category = ?");
    args.push(category);
  }
  if (fromDate) {
    whereConditions.push("date(published_at) >= ?");
    args.push(fromDate);
  }
  if (toDate) {
    whereConditions.push("date(published_at) <= ?");
    args.push(toDate);
  }

  const sql = `
    SELECT 
      id, title, category, source, published_at, scraped_at, 
      teaser, summary, image_url, link,
      ${relevanceClause}
    FROM posts
    WHERE ${whereConditions.join(" AND ")}
    ORDER BY relevance DESC, COALESCE(published_at, scraped_at) DESC
    LIMIT ?
  `;
  
  args.push(limit);

  try {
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
  } catch (error) {
    console.error("Search action failed:", error);
    return [];
  }
}