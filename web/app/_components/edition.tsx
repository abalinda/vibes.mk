import Link from "next/link";
import { CATEGORY_LABELS, isCategory, type Category } from "@/lib/categories";
import { editionTime, type EditionPost } from "@/lib/edition";
import { DECK_CLASS, getStandfirstText } from "@/lib/teaser";
import { ArticleLink } from "./article-link";
import { AiDisclosure } from "./ai-disclosure";
import { EditionBookmarks, EditionImage, EditionSave } from "./edition-controls";
import { RayBurst } from "./ray-burst";
import { ShareButton } from "./share-button";

type StoryProps = { post: EditionPost; now: Date };
type EditionProps = {
  lead: EditionPost;
  supporting: EditionPost[];
  news: EditionPost[];
  category: Category | null;
};

const headlineLink = "before:absolute before:inset-0 hover:underline decoration-[0.05em] underline-offset-[0.11em] focus-visible:outline-2 focus-visible:outline-offset-4";
const sectionStyle = "text-[0.78rem] font-bold uppercase leading-snug tracking-[0.065em] text-muted";
const captionStyle = "flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium leading-snug text-muted";
const buttonStyle = "block border border-ink px-3 py-3 text-center text-[0.95rem] font-semibold transition-colors hover:bg-ink hover:text-paper";

function Timestamp({ post, now, compact = false }: StoryProps & { compact?: boolean }) {
  const stamp = editionTime(post, now);
  return stamp ? (
    <time className={compact ? "font-geist-mono font-semibold text-ink" : undefined} dateTime={stamp.iso} title={stamp.description} aria-label={stamp.description}>
      {stamp.label}
    </time>
  ) : null;
}

function byline(post: EditionPost) {
  const source = post.source?.trim();
  if (post.category === "Blog") return source && source !== "Blog" ? `Од ${source}` : "Vibes.mk";
  if (source) return source;
  try {
    return new URL(post.link).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function section(post: EditionPost) {
  return isCategory(post.category) ? CATEGORY_LABELS[post.category] : "Вести";
}

function Actions({ post }: { post: EditionPost }) {
  const url = post.category === "Blog" ? `/blog/${post.id}` : post.link;
  return (
    <div className="relative z-10 -mr-2 flex shrink-0 items-center">
      <EditionSave post={post} />
      {url && <ShareButton url={url} title={post.title} context="home" variant="inline" />}
    </div>
  );
}

function Lead({ post, now, category }: StoryProps & { category: Category | null }) {
  const deck = getStandfirstText(post);
  const outlet = byline(post);
  const blog = post.category === "Blog";
  const dailyPick = !blog && !category;
  const long = post.title.length > 92;
  return (
    <article className="relative min-[913px]:[&:not(:has(>img))_h1]:text-[clamp(3rem,5.1vw,4.65rem)]">
      <EditionImage key={post.id} url={post.image_url} variant="lead" />
      <div className={`flex flex-wrap items-center justify-between gap-x-3 gap-y-1 ${dailyPick ? "edition-pick" : ""}`}>
        {blog ? (
          <span className="bg-accent px-3 py-2 text-sm font-bold text-black">Блог</span>
        ) : (
          <AiDisclosure label={category ? "Издвоено" : "Избор на денот"} />
        )}
        {dailyPick && <span className={`${sectionStyle} mr-auto max-[480px]:hidden`}>{section(post)}</span>}
        <Actions post={post} />
      </div>
      <h1 className={`my-3 text-balance font-serif font-[795] leading-[1.045] tracking-[-0.027em] max-[721px]:text-center ${
        long
          ? "text-[clamp(1.9rem,3.25vw,3rem)] max-[721px]:text-[clamp(1.8rem,7.2vw,2.4rem)]"
          : "text-[clamp(2.35rem,4.05vw,3.75rem)] max-[721px]:text-[clamp(2rem,8.55vw,2.85rem)]"
      }`}>
        <ArticleLink post={post} feed="home" placement="hero" position={1} className={headlineLink}>
          {post.title}
          {!blog && <span className="sr-only"> (се отвора во ново јазиче)</span>}
        </ArticleLink>
      </h1>
      {deck && <p className={`${DECK_CLASS} text-[clamp(1.15rem,1.52vw,1.38rem)]`}>{deck}</p>}
      <div className={`${captionStyle} mt-4`}>
        {blog && <span>{outlet}</span>}
        <span className="text-[0.95rem] font-semibold text-ink underline underline-offset-4">
          {blog ? "Прочитај го текстот" : outlet ? `Прочитај на ${outlet}` : "Прочитај го целиот текст"}
        </span>
        <Timestamp post={post} now={now} />
      </div>
    </article>
  );
}

function Supporting({ post, now, position }: StoryProps & { position: number }) {
  return (
    <article className="relative min-w-0 max-[913px]:flex max-[913px]:items-start max-[913px]:gap-4">
      <EditionImage key={post.id} url={post.image_url} />
      <div className="min-w-0 flex-1">
        <span className={sectionStyle}>{section(post)}</span>
        <h2 className="mt-1.5 mb-2 font-serif text-[clamp(1.45rem,2.04vw,1.86rem)] font-[745] leading-[1.1] tracking-[-0.02em] max-[913px]:text-[clamp(1.25rem,5.55vw,1.5rem)]">
          <ArticleLink post={post} feed="home" placement="secondary" position={position} className={headlineLink}>
            {post.title}
          </ArticleLink>
        </h2>
        <div className="flex flex-wrap items-center justify-between gap-x-2">
          <div className={captionStyle}>
            <span>{byline(post)}</span>
            <Timestamp post={post} now={now} />
          </div>
          <Actions post={post} />
        </div>
      </div>
    </article>
  );
}

function NewsItem({ post, now, position }: StoryProps & { position: number }) {
  return (
    <li className="relative border-b border-ink/20">
      <article className="grid grid-cols-[minmax(0,1fr)_auto] items-start py-[clamp(0.94rem,1.32vw,1.3rem)]">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[0.85rem] font-medium text-muted">
          <Timestamp post={post} now={now} compact />
          <span>{byline(post)}</span>
        </div>
        <h3 className="row-start-2 mt-1.5 flow-root font-serif text-[clamp(1.23rem,1.59vw,1.58rem)] font-[710] leading-[1.14] tracking-[-0.015em] max-[721px]:col-span-full max-[721px]:mt-3 max-[721px]:text-[clamp(1.1875rem,5.15vw,1.375rem)] max-[721px]:leading-[1.16] max-[721px]:text-pretty">
          <ArticleLink post={post} feed="home" placement="side" position={position} className={headlineLink}>
            <EditionImage url={post.image_url} variant="thumbnail" />
            {post.title}
          </ArticleLink>
        </h3>
        <div className="relative z-10 col-start-2 row-start-1 -my-3 -mr-3.5 size-11 text-muted">
          <EditionSave post={post} />
        </div>
      </article>
    </li>
  );
}

export function Edition({ lead, supporting, news, category }: EditionProps) {
  const posts = [lead, ...supporting, ...news];
  // A long selection continues across the page rather than leaving an empty
  // column under the lead. The same articles stay in order on smaller screens.
  const side = news.length > 7 ? news.slice(0, 6) : news;
  const continuation = news.slice(side.length);
  const now = new Date();
  const next = (
    <Link href={category ? `/all?category=${category}` : "/najnovo"} className={`${buttonStyle} mt-5`}>
      {!category ? "Види ги најновите вести" : category === "Blog" ? "Сите написи" : "Сите вести од рубриката"}
    </Link>
  );
  return (
    <EditionBookmarks postIds={posts.map(post => post.id)}>
      <div className={`mt-[clamp(1.15rem,2.15vw,2rem)] grid items-start gap-[clamp(1.25rem,2.55vw,2.75rem)] ${
        news.length
          ? "min-[721px]:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] min-[913px]:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] min-[1089px]:grid-cols-[minmax(0,1.99fr)_minmax(0,1fr)]"
          : "mx-auto max-w-[54rem]"
      }`}>
        <div className="min-w-0">
          <Lead post={lead} now={now} category={category} />
          {supporting.length > 0 && (
            <div className={`mt-7 grid gap-6 border-t border-ink pt-6 max-[913px]:divide-y max-[913px]:divide-line-soft max-[913px]:gap-0 max-[913px]:pt-0 max-[913px]:[&>article]:py-5 ${
              supporting.length === 2 ? "min-[913px]:grid-cols-2" : ""
            }`}>
              {supporting.map((post, i) => (
                <Supporting key={post.id} post={post} now={now} position={i + 2} />
              ))}
            </div>
          )}
          {!news.length && next}
        </div>
        {news.length > 0 && (
          <aside aria-labelledby="edition-news" className="min-w-0 min-[721px]:border-l min-[721px]:border-ink/20 min-[721px]:pl-[clamp(1.25rem,2.55vw,2.75rem)]">
            <h2 id="edition-news" className="border-b-2 border-ink pb-3 font-serif text-[clamp(1.95rem,2.43vw,2.4rem)] font-[795] leading-none tracking-[-0.035em]">
              {category ? CATEGORY_LABELS[category] : "Вести"}
            </h2>
            <ul>
              {side.map((post, i) => <NewsItem key={post.id} post={post} now={now} position={i + 1} />)}
            </ul>
            {!continuation.length && next}
          </aside>
        )}
      </div>
      {continuation.length > 0 && (
        <>
          <ul
            aria-labelledby="edition-news"
            className={`grid min-[721px]:mt-6 min-[721px]:gap-7 min-[721px]:border-t min-[721px]:border-ink ${
              continuation.length === 3 ? "min-[721px]:grid-cols-3" : "min-[721px]:grid-cols-2"
            }`}
          >
            {continuation.map((post, i) => (
              <NewsItem key={post.id} post={post} now={now} position={side.length + i + 1} />
            ))}
          </ul>
          <div className="mx-auto max-w-sm">{next}</div>
        </>
      )}
      <div className="mt-10 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-ink pt-6 text-center">
        <RayBurst className="size-5" />
        <p className="font-serif text-xl font-bold">Твои вести</p>
        <Link className="py-2 text-[0.95rem] font-semibold underline underline-offset-4 hover:text-link" href="/tvoi-vesti?izberi=1">
          Избери теми што те интересираат
        </Link>
      </div>
    </EditionBookmarks>
  );
}
