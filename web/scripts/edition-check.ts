// Run from web/ with node --import tsx scripts/edition-check.ts
import assert from "node:assert/strict";
import { editionDate, editionTime, selectEdition, type EditionPost } from "../lib/edition";
import { getStandfirstText } from "../lib/teaser";

function story(id: number): EditionPost {
  return {
    id, title: `Вест ${id}`, source: "Извор", link: `https://example.com/${id}`,
    category: "Tech", teaser: null, summary: null, image_url: null,
    published_at: null, scraped_at: null,
  };
}

const posts = Array.from({ length: 20 }, (_, i) => story(i + 1));
for (const count of [0, 1, 2, 3, 4, 11, 12, 13, 20]) {
  const input = posts.slice(0, count);
  const { lead, supporting, news } = selectEdition(input);
  assert.equal(lead, input[0]);
  assert.deepEqual(supporting, input.slice(1, 3));
  assert.deepEqual(news, input.slice(3, 12));
}

for (const featured of [posts[6], story(91)]) {
  const { lead, supporting, news } = selectEdition(posts, featured);
  assert.equal(lead, featured);
  assert.deepEqual([...supporting, ...news], posts.filter(p => p.id !== featured.id).slice(0, 11));
}
assert.equal(selectEdition([], posts[2]).lead, posts[2]);

const now = new Date("2026-07-12T19:00:00Z");
const stamp = (published_at: string | null, scraped_at: string | null = null) =>
  editionTime({ published_at, scraped_at }, now);
assert.equal(stamp(null), null);
assert.equal(stamp("invalid", "invalid"), null);
assert.equal(stamp("2026-07-12T15:00Z", "2026-07-12T16:00Z")?.label, "17:00");
assert.equal(stamp("invalid", "2026-07-12T15:00Z")?.label, "Додадено во 17:00");
assert.equal(stamp(null, "2026-07-11T14:20Z")?.label, "Додадено на 11 јули · 16:20");
assert.equal(stamp("2026-07-11T22:00Z")?.label, "00:00");
assert.equal(stamp("2025-12-25T10:00Z")?.label, "25 декември 2025 г. · 11:00");
assert.equal(editionDate(now).masthead, "Недела, 12 јули 2026 г.");
assert.equal(editionDate(Date.parse("2026-12-31T23:15Z")).masthead, "Петок, 1 јануари 2027 г.");

const title = "Летна школа во Охрид";
const sentence = "Пријавувањето почнува во понеделник.";
assert.equal(getStandfirstText({ title, summary: "Летна школа…", teaser: title.toUpperCase() }), "");
assert.equal(getStandfirstText({ title, summary: "САМО ГОЛЕМИ БУКВИ", teaser: sentence }), sentence);
assert.equal(getStandfirstText({ title, summary: `<p>${sentence}</p> The post ${title} appeared first on Пример.` }), sentence);
assert.equal(getStandfirstText({ title, summary: `${sentence} The post Летна школа…` }), sentence);
const long = getStandfirstText({ title, summary: "Подолг опис ".repeat(35) });
assert(long.length <= 251 && /(?:опис|Подолг)…$/.test(long));
console.log("Edition checks passed for story order, Skopje dates and lead summaries.");
