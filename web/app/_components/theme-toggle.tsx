'use client';

import { useSyncExternalStore } from 'react';
import posthog from 'posthog-js';

const STORAGE_KEY = 'vibes-theme';

const SunIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-5 w-5">
    <circle cx="12" cy="12" r="4" />
    <path strokeLinecap="round" d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
  </svg>
);

const MoonIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-5 w-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
  </svg>
);

const applyTheme = (dark: boolean) => {
  const root = document.documentElement;
  root.classList.toggle('dark', dark);
  root.style.colorScheme = dark ? 'dark' : 'light';
  const color = dark ? '#141210' : '#FDFBF7';
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((m) => m.setAttribute('content', color));
  try {
    localStorage.setItem(STORAGE_KEY, dark ? 'dark' : 'light');
  } catch {
    // storage may be unavailable (private mode); the class still applies for the session
  }
};

// Both the drawer and the masthead read the class set by the no-flash script.
const subscribe = (notify: () => void) => {
  const observer = new MutationObserver(notify);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
};

export function ThemeToggle({ variant = "icon", className = "" }: { variant?: "icon" | "row"; className?: string }) {
  const dark = useSyncExternalStore(subscribe, () => document.documentElement.classList.contains("dark"), () => false);
  const label = dark ? "Светла тема" : "Темна тема";
  const style = variant === "row"
    ? "flex min-h-12 w-full items-center gap-3 border-b border-ink/20 text-sm font-medium"
    : "size-11 shrink-0 place-items-center";
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`${style} text-ink hover:bg-ink/5 ${className}`}
      onClick={() => {
        applyTheme(!dark);
        posthog.capture("theme_toggled", { theme: dark ? "light" : "dark" });
      }}
    >
      {dark ? <SunIcon /> : <MoonIcon />}
      {variant === "row" && label}
    </button>
  );
}
