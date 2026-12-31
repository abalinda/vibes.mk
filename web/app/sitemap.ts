import type { MetadataRoute } from "next";
import { CATEGORIES } from "@/lib/categories";
import { db } from "@/lib/db";

// Read from the database on request: a build has no access to it.
export const dynamic = "force-dynamic";

const SITE = "https://vibes.mk";

/** Our own pages and blog posts. News stories live on their sources' sites. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const blog = await db.execute("SELECT id, updated_at, published_at FROM posts WHERE category = 'Blog' ORDER BY id DESC LIMIT 1000");
  const paths = ["/", ...CATEGORIES.map((category) => `/?category=${category}`), "/najnovo", "/all", "/about"];
  return [
    ...paths.map((path) => ({ url: `${SITE}${path}` })),
    ...blog.rows.map((post) => {
      const changed = new Date(String(post.updated_at ?? post.published_at ?? ""));
      return {
        url: `${SITE}/blog/${post.id}`,
        ...(Number.isNaN(changed.getTime()) ? {} : { lastModified: changed }),
      };
    }),
  ];
}
