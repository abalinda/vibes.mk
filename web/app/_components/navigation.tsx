"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { SignedIn, SignedOut, SignInButton, SignOutButton, SignUpButton, useUser } from "@clerk/nextjs";
import posthog from "posthog-js";
import { isAdminEmail, isLocalDevHost, verifiedEmail } from "@/lib/admins";
import { CATEGORIES, CATEGORY_LABELS } from "@/lib/categories";
import { editionDate } from "@/lib/edition";
import { BookmarkIcon } from "./save-button";
import { NavSearch } from "./nav-search";
import { RayBurst } from "./ray-burst";
import { ThemeToggle } from "./theme-toggle";

const sections = [
  { label: "Избор", value: null, href: "/" },
  { label: "Најново", value: "Latest", href: "/najnovo" },
  { label: "Твои вести", value: "ForYou", href: "/tvoi-vesti" },
  ...CATEGORIES.map(value => ({ label: CATEGORY_LABELS[value], value, href: `/?category=${value}` })),
  { label: "Архива", value: "Archive", href: "/all" },
];

const getDate = () => editionDate(new Date()).masthead;

const updateDate = (notify: () => void) => {
  const timer = window.setInterval(notify, 60_000);
  return () => window.clearInterval(timer);
};

const iconStyle = "grid size-11 shrink-0 place-items-center hover:bg-ink/5 focus-visible:outline-2";
const menuItem = "block border-b border-ink/20 py-2.5 font-serif text-xl font-bold leading-tight hover:underline underline-offset-4";

function Menu() {
  const { user } = useUser();
  const dialog = useRef<HTMLDialogElement>(null);
  const [local, setLocal] = useState(false);
  const admin = local || isAdminEmail(verifiedEmail(user ?? null));
  const close = () => dialog.current?.close();

  return (
    <>
      <button
        type="button"
        aria-label="Отвори мени"
        aria-haspopup="dialog"
        onClick={() => {
          setLocal(isLocalDevHost(window.location.host));
          dialog.current?.showModal();
        }}
        className={`${iconStyle} -ml-2.5`}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[22px]" stroke="currentColor" strokeWidth="1.75">
          <path d="M2 6h20M2 12h20M2 18h20" />
        </svg>
      </button>

      <dialog
        ref={dialog}
        aria-label="Мени"
        onClick={event => { if (event.target === dialog.current) close(); }}
        className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-[min(24rem,94vw)] max-w-none overflow-y-auto overscroll-contain border-r border-ink bg-paper font-sans text-ink backdrop:bg-black/40"
      >
        <div className="min-h-full px-5 pb-6 sm:px-7">
          <div className="sticky top-0 z-10 mb-2 flex items-center justify-between border-b-2 border-ink bg-paper py-2">
            <span className="font-serif text-3xl font-black tracking-tighter">VIBES.</span>
            <button type="button" aria-label="Затвори мени" onClick={close} className={`${iconStyle} -mr-2`}>
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" stroke="currentColor" strokeWidth="1.65">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          <nav aria-label="Страници" className="grid grid-cols-2 gap-x-4">
            {sections.map(item => (
              <Link key={item.href} href={item.href} onClick={close} className={menuItem}>{item.label}</Link>
            ))}
            <Link href="/profil/zacuvano" prefetch={false} onClick={close} className={menuItem}>Зачувано</Link>
            <Link href="/about" onClick={close} className={menuItem}>За нас</Link>
          </nav>
          <ThemeToggle variant="row" />
          <SignedOut>
            <p className="mt-5 text-sm leading-relaxed">Најави се за да избереш теми и да зачувуваш вести.</p>
            <div className="mt-3 grid grid-cols-2 gap-3 text-center text-sm font-semibold" onClickCapture={close}>
              <SignInButton mode="modal">
                <button className="border border-ink px-2 py-3 hover:bg-ink hover:text-paper">Најави се</button>
              </SignInButton>
              <SignUpButton mode="modal">
                <button className="border border-ink bg-accent px-2 py-3 text-black hover:underline">Регистрирај се</button>
              </SignUpButton>
            </div>
          </SignedOut>
          <SignedIn>
            <div className="flex items-center justify-between gap-4 py-3 text-sm font-semibold" onClickCapture={close}>
              <Link href="/profil" className="py-3 hover:underline">Профил и поставки</Link>
              <SignOutButton>
                <button className="py-3 underline underline-offset-4">Одјави се</button>
              </SignOutButton>
            </div>
          </SignedIn>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <IconButton href="https://www.instagram.com/vibes.mkd" label="Instagram"><InstagramIcon /></IconButton>
            <IconButton href="https://www.linkedin.com/company/vibes-mk" label="LinkedIn"><LinkedInIcon /></IconButton>
            {admin && (
              <Link href="/admin" prefetch={false} onClick={close} className="py-2 text-sm font-semibold underline">Администрација</Link>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}

export function NavBar() {
  const date = useSyncExternalStore(updateDate, getDate, getDate);
  return (
    <header className="bg-paper font-sans text-ink">
      <div className="edition-width grid min-h-[4.15rem] grid-cols-[1fr_auto_1fr] items-center border-b border-ink min-[721px]:min-h-[clamp(5.2rem,7.4vw,6.9rem)]">
        <div className="flex items-center gap-4">
          <Menu />
          <span suppressHydrationWarning className="hidden items-center gap-2 text-[0.875rem] font-medium min-[721px]:flex">
            <RayBurst className="size-[23px] [&>circle]:text-accent" />
            <span className="hidden min-[913px]:inline">{date}</span>
            <span className="min-[913px]:hidden">{date.split(", ").at(-1)}</span>
          </span>
        </div>
        <Link
          href="/"
          aria-label="Vibes. Почетна страница"
          className="pb-[0.05em] font-serif text-[clamp(2.3rem,11.25vw,2.7rem)] font-[865] leading-none tracking-[-0.021em] min-[721px]:text-[clamp(3.4rem,5.6vw,5.5rem)]"
        >
          VIBES.
        </Link>
        <div className="-mr-2.5 flex min-w-0 items-center justify-end min-[721px]:gap-1">
          <NavSearch />
          <Link
            href="/profil/zacuvano" prefetch={false} aria-label="Зачувано"
            className="flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 text-[0.92rem] font-medium hover:bg-ink/5 min-[913px]:px-2.5"
          >
            <BookmarkIcon />
            <span className="hidden min-[913px]:inline">Зачувано</span>
          </Link>
          <ThemeToggle className="hidden min-[721px]:grid" />
        </div>
      </div>
    </header>
  );
}

type CategoryNavProps = { activeCategory: string | null; isAllPage?: boolean };

export function CategoryNav({ activeCategory, isAllPage = false }: CategoryNavProps) {
  const pathname = usePathname();
  const strip = useRef<HTMLElement>(null);
  const active = isAllPage ? "Archive" : activeCategory === null && pathname !== "/" ? undefined : activeCategory;

  useEffect(() => {
    const nav = strip.current;
    const link = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !link) return;
    const reveal = () => {
      const box = nav.getBoundingClientRect();
      const item = link.getBoundingClientRect();
      if (item.left >= box.left && item.right <= box.right) return;
      // Keep the previous label intact when opening a category from a deep link.
      const previous = link.previousElementSibling?.getBoundingClientRect();
      const start = previous && item.right - previous.left <= box.width ? previous.left : item.left;
      nav.scrollLeft += start - box.left;
    };
    const observer = new ResizeObserver(reveal);
    observer.observe(nav);
    observer.observe(link);
    return () => observer.disconnect();
  }, [active]);

  return (
    <nav ref={strip} aria-label="Рубрики" className="edition-width scrollbar-hide overflow-x-auto border-b-2 border-ink font-sans text-ink">
      <div className="mx-auto flex w-max items-center gap-[clamp(1.15rem,2.4vw,2.6rem)] whitespace-nowrap">
        {sections.map(({ label, value, href }, index) => (
          <Link
            key={href}
            href={href}
            aria-current={active === value ? "page" : undefined}
            onClick={() => posthog.capture("category_nav", { category: value ?? "Home", label, source: isAllPage ? "all" : "home" })}
            className={`relative flex min-h-[2.85rem] shrink-0 items-center px-0.5 text-[clamp(0.9rem,1.08vw,1.02rem)] font-[565] tracking-[-0.015em] hover:text-link focus-visible:-outline-offset-2 aria-[current=page]:font-[765] aria-[current=page]:shadow-[inset_0_-4px_0_var(--accent)] min-[721px]:min-h-12 ${
              index === 3 ? "before:absolute before:top-1/2 before:-left-[clamp(0.575rem,1.2vw,1.3rem)] before:h-4 before:w-px before:-translate-y-1/2 before:bg-ink/30" : ""
            }`}
          >
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}

const IconButton = ({ href, label, children }: { href: string; label: string; children: ReactNode }) => (
  <a
    href={href}
    target="_blank"
    rel="noreferrer"
    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-ink transition-all hover:bg-accent hover:text-black hover:shadow-[4px_4px_0_var(--shadow)]"
  >
    <span className="sr-only">{label}</span>
    {children}
  </a>
);

const InstagramIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
    <path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3.5A5.5 5.5 0 1 1 6.5 13 5.5 5.5 0 0 1 12 7.5Zm0 2a3.5 3.5 0 1 0 3.5 3.5A3.5 3.5 0 0 0 12 9.5Zm5.75-3.75a1.25 1.25 0 1 1-1.25 1.25 1.25 1.25 0 0 1 1.25-1.25Z" />
  </svg>
);

const LinkedInIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
    <path d="M4.98 3.5A2.25 2.25 0 1 1 2.73 5.75 2.25 2.25 0 0 1 4.98 3.5ZM3 8h4v13H3zm7.5 0h3.83v1.78h.05A4.2 4.2 0 0 1 18.9 8c3.05 0 3.61 2 3.61 4.6V21h-4v-6.07c0-1.45 0-3.31-2-3.31s-2.3 1.58-2.3 3.22V21h-4Z" />
  </svg>
);
