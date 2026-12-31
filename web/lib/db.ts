// The site's only database handle: Cloudflare D1 (binding `DB` in wrangler.jsonc).
// Keeps the small execute()/batch() shape the queries were written against.
// `next dev` uses a local simulated database, never production (see README).
import { getCloudflareContext } from "@opennextjs/cloudflare";

type Arg = string | number | null;
type Statement = string | { sql: string; args?: Arg[] };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Row = Record<string, any>;
export type Result = { rows: Row[]; rowsAffected: number };

type D1Result = { results?: Row[]; meta?: { changes?: number } };
type D1Statement = { bind(...args: Arg[]): D1Statement; all(): Promise<D1Result> };
type D1 = { prepare(sql: string): D1Statement; batch(statements: D1Statement[]): Promise<D1Result[]> };

async function d1(): Promise<D1> {
  const { env } = await getCloudflareContext({ async: true });
  const binding = (env as unknown as { DB?: D1 }).DB;
  if (!binding) throw new Error("D1 binding DB is not configured");
  return binding;
}

const prepare = (conn: D1, statement: Statement) => {
  const { sql, args = [] } = typeof statement === "string" ? { sql: statement } : statement;
  return conn.prepare(sql).bind(...args);
};

const toResult = (r: D1Result): Result => ({ rows: r.results ?? [], rowsAffected: r.meta?.changes ?? 0 });

export const db = {
  async execute(statement: Statement): Promise<Result> {
    return toResult(await prepare(await d1(), statement).all());
  },
  /** Runs all statements in one transaction: if one fails, none are applied. */
  async batch(statements: Statement[]): Promise<Result[]> {
    const conn = await d1();
    return (await conn.batch(statements.map((s) => prepare(conn, s)))).map(toResult);
  },
};
