"use client";

import { useEffect, useRef, useState, type ImgHTMLAttributes, type ReactNode } from "react";

type StoryImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & {
  src?: string | null;
  alt: string;
  /** Shown when there is no image or it fails to load (DESIGN_SYSTEM §9). */
  fallback: ReactNode;
};

/** A story image from another site: never shows the browser's broken-image icon. */
export const StoryImage = ({ src, alt, fallback, ...props }: StoryImageProps) => {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement | null>(null);

  // The image can fail before React attaches onError.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (ref.current?.complete && ref.current.naturalWidth === 0) setFailed(true);
  }, []);

  if (!src || failed) return <>{fallback}</>;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={src.replace(/^http:\/\//i, "https://")}
      alt={alt}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      {...props}
    />
  );
};
