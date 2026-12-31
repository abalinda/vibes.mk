/** Public columns used by the homepage. The contents of Blog posts stay on the reader page. */
export type EditionPost = {
  id: number;
  title: string;
  source: string | null;
  link: string;
  category: string | null;
  image_url: string | null;
  teaser: string | null;
  summary: string | null;
  published_at: string | null;
  scraped_at: string | null;
};

// Keep the full desktop selection (1 + 2 + 9) in the same order at every width.
// The featured slot can point outside the latest batch.
export function selectEdition(posts: EditionPost[], featured?: EditionPost) {
  const lead = featured ?? posts[0];
  const rest = posts.filter((post) => post.id !== lead?.id);
  return { lead, supporting: rest.slice(0, 2), news: rest.slice(2, 11) };
}

const zone = "Europe/Skopje";

const months = [
  "јануари", "февруари", "март", "април", "мај", "јуни",
  "јули", "август", "септември", "октомври", "ноември", "декември",
];
const weekdays = ["Недела", "Понеделник", "Вторник", "Среда", "Четврток", "Петок", "Сабота"];
const calendar = new Intl.DateTimeFormat("en-GB", {
  timeZone: zone, year: "numeric", month: "numeric", day: "numeric",
});
const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: zone, hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

// Some browsers have no Macedonian locale data and display “M12” or “Thu”.
// Let Intl handle Skopje's daylight saving rules and supply the names locally.
export function editionDate(value: Date | number) {
  const parts = calendar.formatToParts(value);
  const part = (name: string) => Number(parts.find(p => p.type === name)?.value);
  const year = part("year");
  const month = part("month") - 1;
  const day = part("day");
  const weekday = weekdays[new Date(Date.UTC(year, month, day)).getUTCDay()];
  const short = `${day} ${months[month]}`;
  const full = `${short} ${year} г.`;
  return { year, short, full, masthead: `${weekday}, ${full}` };
}

export function editionTime(post: Pick<EditionPost, "published_at" | "scraped_at">, now: Date) {
  const published = Date.parse(post.published_at ?? "");
  const added = !Number.isFinite(published);
  const timestamp = added ? Date.parse(post.scraped_at ?? "") : published;
  if (!Number.isFinite(timestamp)) return null;

  const time = clock.format(timestamp);
  const date = editionDate(timestamp);
  const today = editionDate(now);
  const prefix = date.full === today.full ? "" : `${date.year === today.year ? date.short : date.full} · `;
  return {
    iso: new Date(timestamp).toISOString(),
    label: `${added ? (prefix ? "Додадено на " : "Додадено во ") : ""}${prefix}${time}`,
    description: `${added ? "Додадено" : "Објавено"} на ${date.full} во ${time}`,
  };
}
