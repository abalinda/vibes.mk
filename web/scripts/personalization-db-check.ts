// web/scripts/personalization-db-check.ts
// Integration check for the personalization DB layer against the local
// D1 database, scoped to a throwaway user id (cleaned up at the end).
// Run from web/:  npm run db:migrate:local && npm run db:check

const USER = "__db-check-user__";
let failures = 0;
function checkTrue(name: string, cond: boolean) {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}`);
  if (!cond) failures++;
}

async function main() {
  const { db } = await import("../lib/db");
  const personalization = await import("../lib/personalization-db");
  const { SEED_PICKED, SEED_UNPICKED } = await import("../lib/personalization");

  const cleanup = async () => {
    await db.batch(
      [
        { sql: "DELETE FROM user_category_prefs WHERE user_id = ?", args: [USER] },
        { sql: "DELETE FROM user_clicks WHERE user_id = ?", args: [USER] },
        { sql: "DELETE FROM user_saved_posts WHERE user_id = ?", args: [USER] },
      ],
    );
  };

  try {
    await personalization.ensurePersonalizationTables();
    await cleanup(); // start clean in case of a previous crashed run

    checkTrue("no jars for fresh user", (await personalization.getJars(USER)).length === 0);

    await personalization.reseedJars(USER, ["Tech", "Sports"]);
    let jars = await personalization.getJars(USER);
    checkTrue("reseed creates 6 jars", jars.length === 6);
    checkTrue("picked Tech = 5", jars.find(j => j.category === "Tech")?.weight === SEED_PICKED);
    checkTrue("picked flag set", jars.find(j => j.category === "Tech")?.picked === true);
    checkTrue("unpicked Culture = 1", jars.find(j => j.category === "Culture")?.weight === SEED_UNPICKED);

    // Use a real post id so the click log has a plausible row.
    const anyPost = await db.execute({ sql: "SELECT id, category FROM posts ORDER BY id DESC LIMIT 1", args: [] });
    const postId = Number(anyPost.rows[0]?.id ?? 1);

    await personalization.recordClick(USER, postId, "Culture");
    jars = await personalization.getJars(USER);
    const culture = jars.find(j => j.category === "Culture");
    checkTrue("click bumps Culture jar to ~2", Math.abs((culture?.weight ?? 0) - 2) < 0.01);

    const clicks1 = await db.execute({ sql: "SELECT COUNT(*) AS n FROM user_clicks WHERE user_id = ?", args: [USER] });
    checkTrue("click logged", Number(clicks1.rows[0]?.n) === 1);

    await personalization.recordClick(USER, postId, "Culture"); // same post, within 24h
    const clicks2 = await db.execute({ sql: "SELECT COUNT(*) AS n FROM user_clicks WHERE user_id = ?", args: [USER] });
    jars = await personalization.getJars(USER);
    checkTrue("24h dedupe: no second log", Number(clicks2.rows[0]?.n) === 1);
    checkTrue("24h dedupe: no second bump", Math.abs((jars.find(j => j.category === "Culture")?.weight ?? 0) - 2) < 0.01);

    await personalization.recordClick(USER, postId, "iran"); // legacy/unknown category
    checkTrue("unknown category is a safe no-op", (await personalization.getJars(USER)).length === 6);

    await personalization.bumpJar(USER, "Sports");
    jars = await personalization.getJars(USER);
    checkTrue("bumpJar adds a point to Sports (~6)", Math.abs((jars.find(j => j.category === "Sports")?.weight ?? 0) - 6) < 0.01);

    // Re-pick resets learning.
    await personalization.reseedJars(USER, ["Culture"]);
    jars = await personalization.getJars(USER);
    checkTrue("re-pick resets Culture to 5", jars.find(j => j.category === "Culture")?.weight === SEED_PICKED);
    checkTrue("re-pick resets Sports to 1", jars.find(j => j.category === "Sports")?.weight === SEED_UNPICKED);
  } finally {
    await cleanup();
  }

  console.log(failures === 0 ? "\nALL DB CHECKS PASSED" : `\n${failures} DB CHECK(S) FAILED`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((err) => { console.error(err); process.exit(1); });
