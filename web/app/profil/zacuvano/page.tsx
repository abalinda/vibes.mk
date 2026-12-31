import { auth } from "@clerk/nextjs/server";
import { SignInButton } from "@clerk/nextjs";
import Link from "next/link";
import { getSavedPosts } from "@/app/actions/bookmarks";
import { CategoryNav, NavBar } from "@/app/_components/navigation";
import { SavedList } from "../saved-list";

export const dynamic = "force-dynamic";
export const metadata = { title: "Зачувано · Vibes.mk" };

export default async function SavedPage() {
  const { userId } = await auth();
  const saved = userId ? await getSavedPosts().catch(error => {
    console.error("getSavedPosts failed:", error);
    return null;
  }) : null;

  return (
    <div className="min-h-screen font-sans">
      <NavBar />
      <CategoryNav activeCategory={null} />
      <main className="mx-auto max-w-3xl px-5 py-10">
        <h1 className="mb-6 font-serif text-4xl font-extrabold tracking-tight md:text-5xl">Зачувано</h1>
        {!userId ? (
          <>
            <p className="mb-5">Најави се за да ги видиш зачуваните вести.</p>
            <SignInButton mode="modal">
              <button className="border border-ink bg-accent px-5 py-3 font-semibold text-black hover:underline">Најави се</button>
            </SignInButton>
          </>
        ) : saved === null ? (
          <p role="alert">Не успеавме да ги вчитаме зачуваните вести. <a href="/profil/zacuvano" className="font-semibold underline">Пробај повторно</a></p>
        ) : <SavedList initial={saved} />}
        <Link href="/" className="mt-7 block w-fit py-2 font-medium underline underline-offset-4 hover:text-link">На почетната страница</Link>
      </main>
    </div>
  );
}
