import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { CATEGORY_LABELS, isCategory } from "@/lib/categories";
import { selectEdition, type EditionPost } from "@/lib/edition";
import { CategoryNav, NavBar } from "./_components/navigation";
import { AdminBlogCTA } from "./_components/admin-blog-cta";
import { AdminHeroOverride } from "./_components/admin-hero-override";
import { Edition } from "./_components/edition";
import { RayBurst } from "./_components/ray-burst";

type HomeProps = { searchParams: Promise<{ category?: string | string[] }> };

function selectedSection(category?: string | string[]) {
  const name = Array.isArray(category) ? category[0] : category;
  return isCategory(name) ? name : null;
}

export async function generateMetadata({ searchParams }: HomeProps): Promise<Metadata> {
  const category = selectedSection((await searchParams).category);
  if (!category) return { alternates: { canonical: "/" } };
  const label = CATEGORY_LABELS[category];
  return {
    title: `${label} | Vibes`,
    description: category === "Blog"
      ? "Авторски написи на блогот на Vibes."
      : `Внимателно избрани вести од македонските медиуми во рубриката „${label}“.`,
    alternates: { canonical: `/?category=${category}` },
  };
}

const EDITION_COLUMNS = "id, title, link, source, category, image_url, teaser, summary, published_at, scraped_at";
const isLockActive = (lockedUntil?: string | null) => Date.parse(lockedUntil ?? "") > Date.now();

function EmptyState({ category }: { category: string | null }) {
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <RayBurst className="mx-auto mb-5 size-8 text-muted" />
      <h1 className="font-serif text-4xl font-bold">
        {category === "Блог" ? "На блогот сѐ уште нема написи." :
          category ? `Во рубриката „${category}“ сѐ уште нема вести.` : "Во моментов нема вести."}
      </h1>
      <Link href={category ? "/" : "/all"} className="mt-7 inline-block border border-ink px-5 py-3 font-semibold hover:bg-ink hover:text-paper">
        {category ? "На почетната страница" : "Отвори ја архивата"}
      </Link>
    </div>
  );
}

export default async function Home({ searchParams }: HomeProps) {
  const selectedCategory = selectedSection((await searchParams).category);
  const heroSlotId = selectedCategory?.toLowerCase() ?? "main";

  const [postsResult, featuredResult] = await Promise.all([
    (async () => {
      const args = selectedCategory ? [selectedCategory] : [];
      const catFilter = selectedCategory ? "category = ? AND " : "";
      try {
        // Homepage shows only the "good vibes" tier; so-so stories live in najnovo/archive.
        return await db.execute({
          sql: `SELECT ${EDITION_COLUMNS} FROM posts WHERE ${catFilter}good_vibes = 1 ORDER BY scraped_at DESC LIMIT 20`,
          args,
        });
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        if (/no such column: good_vibes/i.test(message)) {
          // Column not created yet (scraper hasn't run) — fall back to unfiltered.
          return db.execute({
            sql: selectedCategory
              ? `SELECT ${EDITION_COLUMNS} FROM posts WHERE category = ? ORDER BY scraped_at DESC LIMIT 20`
              : `SELECT ${EDITION_COLUMNS} FROM posts ORDER BY scraped_at DESC LIMIT 20`,
            args,
          });
        }
        throw err;
      }
    })(),
    (async () => {
      try {
        return await db.execute({
          sql: "SELECT post_id, locked_until, admin_choice, updated_at FROM featured_slots WHERE slot_id = ?",
          args: [heroSlotId],
        });
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        if (/no such column: admin_choice/i.test(message)) {
          return db.execute({
            sql: "SELECT post_id, locked_until, updated_at FROM featured_slots WHERE slot_id = ?",
            args: [heroSlotId],
          });
        }
        throw err;
      }
    })(),
  ]);

  const posts = postsResult.rows as EditionPost[];
  const heroSlotMeta = featuredResult.rows[0];
  let heroPost: EditionPost | undefined;
  // The scraper never rotates the blog slot, so an admin pick there ends with its lock.
  const isExpiredBlogPick = heroSlotId === "blog" && !isLockActive(heroSlotMeta?.locked_until);
  const featuredId = isExpiredBlogPick ? null : heroSlotMeta?.post_id;

  if (featuredId) {
    // Check if the hero is already in our list of 20
    const foundInList = posts.find((p) => p.id === featuredId);

    if (foundInList) {
      heroPost = foundInList;
    } else {
      // If not (it's an older story explicitly featured), fetch it specifically
      const heroResult = await db.execute({
        sql: `SELECT ${EDITION_COLUMNS} FROM posts WHERE id = ?`,
        args: [featuredId],
      });
      heroPost = heroResult.rows[0] as EditionPost | undefined;
    }
  }

  // Only an admin can put a story from another category on a category page.
  if (selectedCategory && heroPost && heroPost.category !== selectedCategory && !heroSlotMeta?.admin_choice) {
    heroPost = undefined;
  }

  const { lead, supporting, news } = selectEdition(posts, heroPost);
  const options = lead ? [lead, ...posts.filter(post => post.id !== lead.id)] : [];

  return (
    <div className="min-h-screen bg-paper font-sans text-ink">
      <NavBar />
      <CategoryNav activeCategory={selectedCategory} />
      <AdminBlogCTA />
      <main className="edition-width pb-12">
        {lead ? (
          <>
            <AdminHeroOverride
              key={`${heroSlotId}-${lead.id}`}
              slotId={heroSlotId}
              currentHeroId={lead.id}
              lockedUntil={heroSlotMeta?.locked_until}
              updatedAt={heroSlotMeta?.updated_at}
              adminChoice={heroSlotMeta?.admin_choice}
              posts={options.map(({ id, title, source, category }) => ({ id, title, source, category }))}
            />
            <Edition lead={lead} supporting={supporting} news={news} category={selectedCategory} />
          </>
        ) : <EmptyState category={selectedCategory ? CATEGORY_LABELS[selectedCategory] : null} />}
      </main>
    </div>
  );
}
