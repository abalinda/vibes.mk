// SQL endpoint for the scraper, which runs outside Cloudflare and so has no D1 binding.
//   POST /  Authorization: Bearer <API_TOKEN>
//   {"statements": [{"sql": "...", "args": [...]}]}
//   -> {"results": [{"rows": [[...]], "rowsAffected": 0}]}
// All statements run in one transaction. The token grants full access to the database.

const sha256 = (text) => crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));

async function isAuthorized(request, env) {
  if (!env.API_TOKEN) return false;
  const [given, expected] = await Promise.all([
    sha256(request.headers.get("Authorization") ?? ""),
    sha256(`Bearer ${env.API_TOKEN}`),
  ]);
  return crypto.subtle.timingSafeEqual(given, expected);
}

export default {
  async fetch(request, env) {
    if (!(await isAuthorized(request, env))) return Response.json({ error: "unauthorized" }, { status: 401 });
    if (request.method !== "POST") return Response.json({ error: "use POST" }, { status: 405 });

    const statements = (await request.json().catch(() => null))?.statements;
    if (!Array.isArray(statements) || statements.length === 0) {
      return Response.json({ error: "statements must be a non-empty array" }, { status: 400 });
    }

    try {
      const results = await env.DB.batch(
        statements.map(({ sql, args = [] }) => env.DB.prepare(sql).bind(...args))
      );
      return Response.json({
        results: results.map((r) => ({
          rows: (r.results ?? []).map((row) => Object.values(row)),
          rowsAffected: r.meta?.changes ?? 0,
        })),
      });
    } catch (err) {
      return Response.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 });
    }
  },
};
