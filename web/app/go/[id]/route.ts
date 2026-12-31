import { after, NextRequest, NextResponse } from "next/server";
import { resolveUserId } from "@/lib/dev-user";
import { db } from "@/lib/db";
import { recordClick } from "@/lib/personalization-db";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const postId = Number(id);

  if (!Number.isFinite(postId)) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  try {
    const result = await db.execute({
      sql: "SELECT link, category FROM posts WHERE id = ? LIMIT 1",
      args: [postId],
    });

    const post = result.rows[0];
    const targetUrl = (post?.link as string | null) ?? null;

    if (!targetUrl || !/^https?:\/\//i.test(targetUrl)) {
      return NextResponse.redirect(new URL("/", request.url));
    }

    // Counting and personalization never block or break the redirect.
    const userId = await resolveUserId().catch(() => null);
    after(async () => {
      const results = await Promise.allSettled([
        db.execute({
          sql: "UPDATE posts SET clicks = COALESCE(clicks, 0) + 1 WHERE id = ?",
          args: [postId],
        }),
        userId ? recordClick(userId, postId, String(post?.category ?? "")) : null,
      ]);
      for (const result of results) {
        if (result.status === "rejected") console.error("Click tracking on /go failed:", result.reason);
      }
    });

    return NextResponse.redirect(targetUrl, 307);
  } catch (error) {
    console.error("Redirect error on /go:", error);
    return NextResponse.redirect(new URL("/", request.url));
  }
}
