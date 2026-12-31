import type { Metadata } from "next";
import Link from "next/link";
import { GHOST_BUTTON, MessagePage, PRIMARY_BUTTON } from "./_components/message-page";

export const metadata: Metadata = { title: "Страницата не е пронајдена | Vibes" };

export default function NotFound() {
  return (
    <MessagePage title="Страницата не е пронајдена" text="Можеби е преместена или веќе не постои.">
      <Link href="/" className={PRIMARY_BUTTON}>
        Почетна
      </Link>
      <Link href="/najnovo" className={GHOST_BUTTON}>
        Најново
      </Link>
    </MessagePage>
  );
}
