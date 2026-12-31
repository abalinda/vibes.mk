"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useAuth } from "@clerk/nextjs";
import { getSavedIds } from "@/app/actions/bookmarks";
import type { EditionPost } from "@/lib/edition";
import { SaveButton } from "./save-button";

// Fetch one small set for the whole edition, keeping accounts out of the public page cache.
const Bookmarks = createContext<Set<number> | null>(null);

export function EditionBookmarks({ postIds, children }: { postIds: number[]; children: ReactNode }) {
  const { userId } = useAuth();
  const [loaded, setLoaded] = useState<{ user: string; ids: number[]; saved: Set<number> }>();
  useEffect(() => {
    if (!userId) return;
    let stale = false;
    const update = (saved: number[]) => {
      if (!stale) setLoaded({ user: userId, ids: postIds, saved: new Set(saved) });
    };
    getSavedIds(postIds).then(update, () => update([]));
    return () => { stale = true; };
  }, [userId, postIds]);

  const saved = loaded && loaded.user === userId && loaded.ids === postIds ? loaded.saved : null;
  return <Bookmarks.Provider value={saved}>{children}</Bookmarks.Provider>;
}

export function EditionSave({ post }: { post: Pick<EditionPost, "id" | "title" | "category" | "source"> }) {
  const saved = useContext(Bookmarks);
  return (
    <SaveButton
      key={`${post.id}-${saved?.has(post.id)}`}
      postId={post.id}
      context="home"
      title={post.title}
      category={post.category}
      source={post.source}
      saved={saved?.has(post.id) ?? false}
      pending={!saved}
      variant="inline"
    />
  );
}

const imageStyles = {
  lead: {
    minWidth: 360, minHeight: 160,
    className: "mb-4 aspect-[2.16] w-full max-[913px]:aspect-[1.57] max-[721px]:aspect-[1.65]",
  },
  supporting: {
    minWidth: 160, minHeight: 90,
    className: "mb-3 aspect-[1.84] w-full max-[913px]:mb-0 max-[913px]:aspect-square max-[913px]:w-[30%] max-[913px]:shrink-0",
  },
  thumbnail: {
    minWidth: 96, minHeight: 64,
    // A float gives long headlines the full row width below the photo.
    className: "float-right mb-1 ml-3.5 aspect-[4/3] w-[min(29%,8.75rem)] min-[721px]:hidden",
  },
};

export function EditionImage({ url, variant = "supporting" }: { url: string | null; variant?: keyof typeof imageStyles }) {
  const [failed, setFailed] = useState<string>();
  if (!url || failed === url) return null;
  const { minWidth, minHeight, className } = imageStyles[variant];
  const lead = variant === "lead";

  // Some feeds supply a tiny thumbnail or tracking pixel. Treat these like
  // missing photos, including when the request finished before hydration.
  const checkSize = (image: HTMLImageElement | null) => {
    if (!image?.complete) return;
    if (image.naturalWidth < minWidth || image.naturalHeight < minHeight) {
      setFailed(url);
    }
  };
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={checkSize}
      onLoad={e => checkSize(e.currentTarget)}
      key={url}
      src={url.replace(/^http:\/\//i, "https://")}
      alt=""
      decoding="async"
      referrerPolicy="no-referrer"
      loading={lead ? "eager" : "lazy"}
      fetchPriority={lead ? "high" : variant === "thumbnail" ? "low" : "auto"}
      onError={() => setFailed(url)}
      className={`bg-surface-2 object-cover ${className}`}
    />
  );
}
