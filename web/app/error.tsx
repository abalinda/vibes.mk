"use client";

import { useEffect } from "react";
import { GHOST_BUTTON, MessagePage, PRIMARY_BUTTON } from "./_components/message-page";

export default function ErrorPage({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <MessagePage title="Нешто тргна наопаку" text="Вестите не можат да се вчитаат во моментот. Пробај повторно за неколку минути.">
      <button type="button" onClick={() => window.location.reload()} className={PRIMARY_BUTTON}>
        Пробај повторно
      </button>
      {/* A full page load, so the error state is cleared. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/" className={GHOST_BUTTON}>
        Почетна
      </a>
    </MessagePage>
  );
}
