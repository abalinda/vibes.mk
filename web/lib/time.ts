/**
 * Formats an ISO-ish timestamp into a short Macedonian relative-time label.
 * Mirrors the freshness language used across the latest feed and the homepage.
 */
export const formatRelativeTime = (value?: string | null, nowValue?: number): string => {
  if (!value) return "Неодамна";
  const timestamp = new Date(value).getTime();
  if (Number.isNaN(timestamp)) return "Неодамна";

  const now = nowValue ?? Date.now();
  const diffMinutes = Math.max(0, Math.floor((now - timestamp) / (1000 * 60)));

  if (diffMinutes < 15) return "Тазе";
  if (diffMinutes < 60) return `пред ${diffMinutes} минути`;
  if (diffMinutes < 120) return "пред 1 час";

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 48) return `пред ${diffHours} часа`;

  const diffDays = Math.floor(diffHours / 24);
  return `пред ${diffDays} дена`;
};

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Relative-time label for a post. Uses scraped_at, except when the story was
 * published over a day before we found it: then it shows its real age.
 */
export const getRelativePostTime = (
  post: { scraped_at?: string | null; published_at?: string | null } | null | undefined,
  nowValue?: number,
): string => {
  const scraped = Date.parse(post?.scraped_at ?? "");
  const published = Date.parse(post?.published_at ?? "");
  if (scraped - published > DAY_MS) return formatRelativeTime(post?.published_at, nowValue);

  const primary = formatRelativeTime(post?.scraped_at, nowValue);
  if (primary !== "Неодамна") return primary;
  return formatRelativeTime(post?.published_at, nowValue);
};
