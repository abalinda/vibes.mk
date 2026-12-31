# Vibes — Brand & Design System

> The single source of truth for how **vibes.mk** looks, feels, and speaks.
> **Every new feature, component, and commit to `web/` must follow this document.** When you add UI, match these tokens and recipes instead of inventing new ones. If a genuinely new pattern is needed, add it here in the same PR so the system stays whole.

This system is **extracted from the live codebase** (`app/globals.css`, `app/layout.tsx`, `app/_components/*`, `app/page.tsx`, `app/najnovo/latest-feed.tsx`, `lib/teaser.ts`). It is descriptive of what exists *and* prescriptive for what comes next.

---

## 1. Brand essence

**Vibes is an AI-curated Macedonian news aggregator with an editorial, print-magazine soul.** It looks like a confident independent newspaper, not a generic content feed.

**Personality:** youthful but not childish, editorial but not stuffy, warm but credible. "Професионално, но не здодевно."

**Editorial stance (from the About page — treat as brand law):**
- **Позитивност, но реалност** — positive framing, but we don't dodge important topics.
- **Квалитет** — everything is hand/AI-curated; nothing dumped.
- **Доверба и транспарентност** — no sensationalism, **no clickbait, ever.**
- **Младешки дух и свеж пристап** — fresh, energetic, modern.
- **Заедница** — built *for and with* readers.

**Design north star:** _editorial neo-brutalism_ — a clean off-white "paper" canvas, hard black hairline borders, crisp offset (zero-blur) shadows, big Alegreya headlines, one electric yellow that does all the shouting, and a single signature **ray-burst** mark (§6) — an abstract Macedonian sun.

---

## 2. Logo & wordmark

- **Wordmark:** `VIBES.` — always **uppercase, with the trailing period.** The period is part of the mark; don't drop it.
- The live masthead in `app/_components/navigation.tsx` centers the Alegreya wordmark between equal-width columns. Its weight is 865. The logo links to the homepage. Reserve the page’s `h1` for its headline.
- Use the current ink color for the menu, search, save and theme icons. The app icon lives in `public/logo_homepage.png`.
- The tagline is „Твои вести, секој ден“.

---

## 3. Color system

The palette is deliberately tiny: **paper + ink + one yellow**, with electric blue for interaction and coral reserved for a breaking/alert semantic. Everything else is neutral gray. **Apply brand colors through their token utilities — `bg-accent`, `text-link` — never raw hex.**

### Core tokens

| Token | Hex | Role |
|---|---|---|
| **Paper** | `#FDFBF7` | The universal background ("paper" feel). Also the PWA `theme-color`. Page bg, nav, drawers, modals. |
| **Paper (alt)** | `#F8F6F0` | Rare slightly-deeper paper for subtle layering. |
| **Ink** | `#000000` / `neutral-900` | Borders, text, the "invert" hover fill. Body text is `text-neutral-900`. |
| **Signature Yellow** | `#FFD300` → `bg-accent` | The lead selection button, active navigation underline, ray-burst and selected calls to action. Use black text on yellow. |
| **Electric Blue** | `#002CFF` → `text-link` | Interactive/source accent: source labels, link hover (`group-hover:text-link`), blog-body links. |
| **Alert** | `#f26d6d` → `bg-alert` | The **ВАЖНО / Тренд** urgency semantic — the *one* sanctioned use of coral, as the alert variant of the signpost label (§7). Recipe is defined and documented; it goes live only when the curator emits an urgency flag. Never use coral for generic decoration. |

### Soft yellow fills (warm gradients / glows)

Use subtle fills in sign-in panels. On the homepage the invitation to choose topics follows the news.

| Hex | Use |
|---|---|
| `#FFE86A` | Radial glow highlight |
| `#FFF8D8` | Gradient panel start |
| `#FFFBEE` | Popover/card tint (e.g. Clerk `UserButton` popover) |

### Neutrals

Grayscale ladder via Tailwind `neutral-*`. Common: `neutral-200` (hairlines/dividers), `neutral-300` (column rules), `neutral-400` (placeholder/disabled), `neutral-500`/`neutral-600` (muted labels), `neutral-700`/`neutral-800` (secondary text). Blog body uses `#1F2937` (text), `#4B5563` (quote), `#E5E7EB` (rules).

### Shadow tints (the neo-brutalist signature)

Shadows are **hard, offset, zero-blur**, in near-transparent black. This is a defining trait — never use soft blurred Material shadows. **The tint is a token; the offset geometry stays inline** — e.g. `shadow-[6px_6px_0_var(--shadow)]`. Tokens flip for dark mode, so an offset shadow never vanishes on the dark canvas (the old raw `#000000xx` literals did).

| Token | Light | Dark | Use |
|---|---|---|---|
| `var(--shadow)` | `rgba(0,0,0,.07)` | `rgba(0,0,0,.55)` | **Default** card / button / panel offset |
| `var(--shadow-strong)` | `rgba(0,0,0,.10)` | `rgba(0,0,0,.65)` | Strong hover / modal / heavy CTA |
| `var(--shadow-alert)` | `rgba(255,0,0,.07)` | `rgba(255,90,90,.22)` | Reserved red-tinted offset, pairs with `bg-alert` |

> Rule of thumb: resting elements carry `var(--shadow)`; the **offset grows on hover** to imply lift (see §6 Elevation). `#e5e5e5` (token `border-line-soft`) remains an opaque hairline variant on light surfaces.

**Color don'ts:** no new brand hues without adding them here; never introduce a second accent that competes with `#FFD300`; never use pure blurred shadows; **apply brand colors/shadows through their token utilities, not raw hex**; keep coral to the reserved alert semantic.

### Dark mode (semantic tokens)

Dark mode is **class-based**: `<html>` gets `.dark` from a no-flash inline script in `app/layout.tsx` (defaults to light; the nav toggle persists a choice to `localStorage['vibes-theme']`). Colors are driven by **semantic CSS-variable tokens** defined in `app/globals.css` and exposed as Tailwind utilities through `@theme inline`.

**Use these token utilities for all new UI** — they flip automatically, so you never hand-author a second set of dark colors:

| Utility | Light | Dark | Use |
|---|---|---|---|
| `bg-paper` / `text-ink` | `#FDFBF7` / `#171717` | `#141210` / `#ECE8DF` | Page canvas + primary text |
| `bg-surface` | `#ffffff` | `#1D1A15` | Cards, nav, inputs, modals |
| `bg-surface-2` | `#FAF8F2` | `#26221B` | Hover/inset surfaces, image placeholders |
| `text-muted` | `#525252` | `#A8A097` | Secondary / metadata text |
| `border-line` | `#000000` | `rgba(255,255,255,.16)` | Editorial hairline border |
| `border-line-soft` | `#E5E5E5` | `rgba(255,255,255,.10)` | Dividers, soft borders |
| `text-link` | `#002CFF` | `#8AA0FF` | Interaction/source accent (blue lightens in dark) |
| `bg-accent` | `#FFD300` | `#FFD300` | Signature yellow (unchanged — pops on both) |
| `var(--shadow)` | `rgba(0,0,0,.07)` | `rgba(0,0,0,.55)` | Offset-shadow tint, e.g. `shadow-[6px_6px_0_var(--shadow)]` |
| `var(--shadow-strong)` | `rgba(0,0,0,.10)` | `rgba(0,0,0,.65)` | Stronger offset (modals, heavy CTAs) |

**How existing literals map (use these substitutions when converting a surface):**
- `bg-[#FDFBF7]`→`bg-paper` · `text-neutral-900`→`text-ink` · `border-black`→`border-line` · `bg-white`→`bg-surface` · `border-neutral-200`→`border-line-soft` · `text-[#002CFF]`/`text-blue-600`→`text-link` · `bg-[#FFD300]`→`bg-accent` · `shadow-[…_#000000xx]`→`shadow-[…_var(--shadow)]`.
- **Invert fills** (`bg-black text-white`, `hover:bg-black hover:text-white`) → `bg-ink text-paper` / `hover:bg-ink hover:text-paper`. These invert correctly in *both* themes (dark-on-light becomes light-on-dark) — the preferred pattern for primary buttons and hover-invert badges.
- **Always-yellow surfaces keep DARK text** (`text-black` / `text-neutral-900`) — never switch their text to `text-ink` (it would go light on a yellow chip). Likewise, overlay **scrims stay dark** in both themes (`bg-black/20`–`/50`).
- Brand hues that read on both themes use their **always-on token** (`bg-accent` for `#FFD300`) — identical in both themes, but kept as a token so there's one source of truth.

**Dark don'ts:** don't add parallel `dark:` hex values when a token exists; don't flip text on always-accent surfaces; don't let an offset shadow vanish on dark — use `var(--shadow)`.

---

## 4. Typography

Three families, each with a fixed job. They are wired in `app/layout.tsx` and mapped to classes in `app/globals.css`. **Every font is loaded with the `cyrillic` subset** (`subsets: ['latin', 'cyrillic']`) — the product is Macedonian Cyrillic, and a latin-only subset silently falls back to system fonts for all real content.

| Family | CSS var | Class | Job |
|---|---|---|---|
| **Alegreya** | `--font-display` | `.font-serif` | **Headlines & editorial.** Logo, hero/H2/H3 titles, big statements. A distinctive editorial serif with a real Macedonian-Cyrillic cut (incl. localized italics) and weights to 900. Almost always `font-black`/`font-bold`, tight tracking, tight leading. |
| **Inter** | `--font-inter` | `.font-sans` | **UI & body.** Section labels, buttons, paragraphs, navigation, modal copy. |
| **Geist Mono** | `--font-geist-mono` | `.font-geist-mono` | Short timestamps in the news list. Feed teasers use `.font-mono`. |

### Headlines

Use Alegreya with tight spacing. The Edition lead is the only `h1`, at weight 795 with balanced wrapping and 1.045 line height. The two supporting stories have `h2` headings. Under the „Вести“ heading, list items use `h3`. See `app/_components/edition.tsx` for the responsive sizes.

### The teaser/metadata recipe (very distinctive — keep it consistent)
**UPPERCASE, monospace, muted.** The teaser text helper *and* its type recipe live in **`lib/teaser.ts`** — import them, don't re-roll them:
```tsx
import { getTeaserText, TEASER_CLASS } from "@/lib/teaser";
// TEASER_CLASS = "font-mono uppercase tracking-[0.12em] leading-relaxed text-muted"
<p className={`${TEASER_CLASS} text-xs md:text-sm line-clamp-3`}>{getTeaserText(post)}</p>
```
Tracking is **capped at `0.12em`** — Cyrillic loses legibility past that at small sizes (it used to range 0.15–0.3em). Color is `text-muted` (theme-aware), so teasers no longer use fixed dark neutrals that vanished in dark mode. Short mono *labels* (dates, counters) may still use `tracking-widest`/`tracking-[0.2em]`.

### Labels and summaries

Use Inter for Edition section labels, actions and source names. Keep category names short. Apply uppercase with CSS only to the selection button and category labels. The list heading „Вести“ is a bold serif above a two-pixel rule.

Use `getStandfirstText(post)` and `DECK_CLASS` from `lib/teaser.ts` for the lead. The summary is upright Alegreya, natural case, with 1.38 line height. Keep it left-aligned at every width. Drop duplicated headlines, uppercase-only copy and feed boilerplate. If there is no additional detail, omit this paragraph. Other feeds retain their compact teaser treatment.

### Long-form (blog reader)
Use the `.blog-body` class (defined in `globals.css`): serif, `line-height: 1.8`, links in `#002cff`, images `border-radius: 12px`.

Load the Cyrillic subset for all brand fonts. Reserve the display face for headings, the lead summary and long-form reading.

---

## 5. Borders, shape & surfaces

- On the homepage, use an open layout with square, unframed photography. Separate stories with `border-ink/20` and use stronger rules for section changes. The „Вести“ list pairs headlines with photos on phones and stays text-only in the narrow desktop column.
- The latest feed uses separate cards with `rounded-xl border border-line-soft bg-surface` and an offset shadow.

```tsx
// Feed card shell (canonical)
<article className="rounded-xl border border-line-soft bg-surface shadow-[6px_6px_0_var(--shadow)]
                    transition-transform duration-200 hover:-translate-y-[3px] hover:shadow-[10px_10px_0_var(--shadow)]">
```

---

## 6. The signature, elevation & motion

### The one signature — the ray-burst mark
Vibes has **one** identity mark: an abstract **ray-burst** (a "vibe" — a spark of rays around a solid core), an abstract Macedonian sun in the signature yellow. It is **not** the 16-ray Vergina sun (a politically contested symbol) — eight even rays, hard and geometric. Component: `app/_components/ray-burst.tsx`, drawn in `currentColor` so it picks up `text-accent`/ink and flips in dark mode.

- The lead’s ray-burst sits inside the yellow selection button between the photograph and the headline. The button opens the disclosure in §7.
- **The AI-curation mark:** the ray-burst doubles as Vibes' "curated by AI" glyph. Wherever curation/AI is surfaced, pair the ray-burst with the one-tap disclosure (§7) — this is how the *"hand/AI-curated"* promise (§1) becomes visible. Reuse this one mark for that meaning; don't invent a second AI icon.
- **Supporting:** a small tick on section headers (§4); the empty-state graphic (muted, `text-neutral-300 dark:text-neutral-600`).
- Keep it **intentional and rare** — it is the thing the page is remembered by. Don't sprinkle it as generic decoration.

The **offset-shadow lift** below is the brand's signature *interaction*; the ray-burst is the signature *mark*. Everything else stays quiet.

### Elevation = offset, not blur
Resting shadow is a small hard offset; on hover the element **lifts** (`-translate-y`) and the **offset grows** — the "sticker peeling off the page" feel. **Use the shadow tokens** (§3), never raw `#000000xx`.

| State | Pattern |
|---|---|
| Rest | `shadow-[4px_4px_0_var(--shadow)]` (small) … `shadow-[10px_10px_0_var(--shadow)]` (panels) |
| Hover (lift) | add `hover:-translate-y-0.5` (or `-translate-y-[3px]`) **and** bump offset, e.g. `hover:shadow-[10px_10px_0_var(--shadow)]` |
| Hover (invert) | `hover:bg-ink hover:text-paper` — or the premium variant `hover:bg-ink hover:text-accent` |
| Hover (yellow swap) | `hover:bg-accent hover:text-black` (ink buttons → yellow on hover) |

### Motion
- **Easing:** `cubic-bezier(0.22,1,0.36,1)` (expo-out, the default) and `cubic-bezier(0.33,1,0.68,1)`.
- **Duration:** `200–400ms`. Micro-interactions 200ms; layout/expansion 300–400ms.
- The homepage renders the entire lead immediately. Keep the masthead and „Најново“ link still.
- Underline headlines on hover and give keyboard focus a visible outline.

Respect `prefers-reduced-motion` for **all** looping/large animations — gate with the `motion-safe:` variant or a `no-preference` block.

---

## 7. Component recipes

Copy these. They are the canonical building blocks — extend them, don't replace them.

### Buttons

```tsx
// PRIMARY (ink) — default action
<button className="px-5 py-3 rounded-xl border border-line bg-ink text-paper
  text-xs font-bold uppercase tracking-[0.25em]
  transition-all duration-200 ease-out
  hover:-translate-y-0.5 hover:shadow-[10px_12px_0_var(--shadow-strong)]
  focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ink)]">
  Најново денес
</button>

// YELLOW CTA — high-intent (sign up, key conversion)
<button className="flex items-center justify-between border border-line bg-accent text-black
  px-4 py-3 text-[11px] font-bold uppercase tracking-[0.3em]
  shadow-[6px_6px_0_var(--shadow)] transition-all hover:-translate-y-0.5 hover:shadow-[10px_10px_0_var(--shadow)]">
  <span>Креирај профил</span><span className="font-mono">+</span>
</button>

// GHOST — secondary, inverts to yellow
<button className="px-5 py-3 rounded-xl border border-line/50 bg-surface text-ink
  text-xs font-bold uppercase tracking-[0.25em] transition-all
  hover:border-line hover:bg-accent hover:text-black hover:-translate-y-0.5 hover:shadow-[8px_10px_0_var(--shadow)]">
  За нас
</button>
```

### Pills & chips

```tsx
// Use badges only inside feed cards. The Edition source is plain text.

// Freshness badge — "Тазе" (yellow) vs time (ink)
<span className="text-[10px] font-black uppercase tracking-widest rounded-full px-2 py-1
  bg-accent text-black">Тазе</span>  // else: bg-ink text-paper → "пред 12 минути"
```

### Icon buttons (circular, hard border)

```tsx
<a className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-ink
  transition-all hover:bg-accent hover:text-black hover:shadow-[4px_4px_0_var(--shadow)]">{/* inline SVG */}</a>
```

### Signature ray-burst (§6)

```tsx
import { RayBurst } from "./_components/ray-burst";
<RayBurst className="h-3.5 w-3.5 text-accent" />                        // section tick / hero eyebrow
<RayBurst className="h-8 w-8 text-neutral-300 dark:text-neutral-600" /> // empty-state graphic
```
> Inherits `currentColor`; size with `h-`/`w-`. One memorable use (the hero), small supporting ticks elsewhere — never decorative spam.

### How the selection works

Use `<AiDisclosure label="Избор на денот" />` on the homepage and `label="Издвоено"` on category pages. The entire label opens a native dialog titled „Како ги избираме вестите?“. The copy in `app/_components/ai-disclosure.tsx` describes selection and summaries from available excerpts, possible human selection of a lead and where to read the original. Blog posts carry the label „Блог“.

### Signpost label (incl. the ВАЖНО / alert variant)
A bold mono label that fronts curated copy to make it scannable (the Axios "why-it-matters" pattern). One shape; **tone via the left rule**, keeping the text ink (accessible). The **alert** rule is the one sanctioned use of coral (§3):
```tsx
// default — accent rule
<span className={`${KICKER_CLASS} text-[10px] tracking-[0.2em] text-ink border-l-2 border-accent pl-2`}>ЗОШТО Е ВАЖНО</span>
// alert / breaking — coral rule
<span className={`${KICKER_CLASS} text-[10px] tracking-[0.2em] text-ink border-l-2 border-alert pl-2`}>ВАЖНО</span>
```
> Vocabulary: **ЗОШТО Е ВАЖНО · НАКРАТКО · КОНТЕКСТ · ВАЖНО/ТРЕНД**. The label content (and the alert flag) comes from the curator — until that data lands, these stay defined-but-unused (never decorative). See `VIBES_V2_PLAN.md` Themes B/C.

### Search input

```tsx
<input className="h-11 w-full rounded-full border border-line/20 bg-surface px-12 text-sm font-sans
  placeholder:text-neutral-500 shadow-[3px_3px_0_var(--shadow)]
  focus:border-line focus:outline-none focus:ring-2 focus:ring-accent/60 transition-all" />
```
> **Focus ring is yellow** (`focus:ring-accent/60`). Use this for all focusable inputs.

### Sharing and bookmarks

Place actions alongside each story link, outside the anchor. Edition uses `variant="inline"` with 44 px tap targets. A single headline link extends across each article. The label, save and share buttons sit above the clickable area as siblings. The list keeps its bookmark action. The lead and supporting stories also offer sharing.

Use the source link for external stories and the canonical blog URL for original writing. `ShareButton` offers native sharing where available, an accessible dialog on Edition and the existing menu for `icon` and `pill` variants elsewhere. `EditionBookmarks` loads the signed-in reader’s saved IDs once for the displayed selection. Signed-out readers can open sign-in from a bookmark.

### Dialogs

Use `showModal()` on named native dialogs for navigation, search, sharing and the selection explanation. Include a close button. Support Escape, focus return and scroll containment. Search on the archive page focuses the existing field. Keep the Edition homepage free of automatic sign-up overlays.

### Message page (error, not found)
`<MessagePage title text>` (`app/_components/message-page.tsx`): site navigation, the muted ray-burst (§6 empty-state size), one serif headline, one sentence, and a PRIMARY + GHOST button pair as children. Used by `app/error.tsx` and `app/not-found.tsx`. Say what happened and what to do next; no jokes, no error codes.

### "Read more" affordance
```tsx
<span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest
  border-b-2 border-transparent group-hover:border-accent">Прочитај повеќе →</span>
```

### Vibe bars («Твојот вајб»)
Horizontal progress bars showing the user's live category weights (see
`app/_components/vibe-profile.tsx`). Track: `h-4 border border-line
bg-surface-2 rounded-sm`; fill: `bg-accent border-r border-line`, width =
percentage (min 2% so a bar is always visible). Label: mono UPPERCASE
`tracking-[0.2em]`; picked categories get a `★`. Never animate the fill.

**Collapsible variant:** on the «Твои вести» feed page the card is a native
`<details defaultCollapsed>` disclosure — closed by default, `<summary>` holds
the «Твојот вајб» heading + an «Отвори» mono hint (hidden when open) and a
chevron that rotates via `group-open:rotate-180`. Drop the native marker with
`list-none [&::-webkit-details-marker]:hidden` and keep a `focus-visible`
outline for keyboard users. On `/profil` the card stays expanded.

### Selectable category card (wizard)
Toggle card used in the «Твои вести» wizard (`app/tvoi-vesti/vibe-wizard.tsx`).
Unselected: `bg-surface-2 border border-line`; selected: `bg-accent
text-black shadow-[6px_6px_0_var(--shadow)] -translate-y-0.5` with a mono
`✓ Избрано` micro-label. Always toggled via `<button aria-pressed>`.

### Save button (article card bookmark toggle)
Icon-button toggle for bookmarking articles, rendered in the top-right corner of feed cards. Shape: `h-9 w-9 rounded-full border border-line`. Idle state: `bg-surface/90 text-ink` with `hover:bg-ink hover:text-paper` transition. Saved state: `bg-accent text-black`. Uses `aria-pressed` for toggle state and `aria-label` for screen readers. **Must call `preventDefault` and `stopPropagation`** on click — the card is wrapped in an `ArticleLink`, and saving must never navigate.

### Admin editor (focus mode, mobile-first)
The blog editor (`app/admin/blog/[id]/editor.tsx`) drops the site nav for a **focus-mode action bar**: `sticky top-0 z-50 h-14 border-b border-line bg-paper` holding a round back button, the mono save status (`Зачувано ✓` / `Се зачувува…`), a GHOST «Прегледај» and a PRIMARY ink «Објави» — all `h-10`+ tap targets that fit at 360px. The formatting toolbar sits **sticky under it** (`top-14 z-40`, ≥40px buttons, glyph labels + `aria-label`s, inline-SVG icons) rather than above the keyboard (iOS hides fixed-bottom bars). The writing surface *is* `.blog-body`, so what you type is what readers get. Tabs (`Уреди · Преглед · Предлог`) are an ink-filled active chip over a `border-b-4 border-line` rule; the Claude-suggestion tab carries a small `bg-accent` dot. Errors/notices use an ink left rule (`border-l-4 border-l-line`) — **not** coral, which stays reserved for ВАЖНО.

---

## 8. Layout & grid

- **Edition A** uses `.edition-width` to align the masthead, navigation, stories and footer at a maximum of 83.5rem. The masthead scrolls away with the page. The category strip scrolls horizontally and reveals the active category. Search, saved articles and the drawer are available at all widths.
- `selectEdition` in `lib/edition.ts` returns one lead, up to two supporting articles and up to nine news items in the same order on every screen. A featured story appears once. A sparse category drops the unused column.
- Through **720 px**, stack the stories and center „Избор на денот“ and the lead headline on the page. Keep save and share on the right and the summary, attribution, supporting headlines and list left-aligned. At 721 px, align the label and headline left and move the news column beside the lead. At 913 px, place the two supporting stories side by side. When the list has eight or nine items, its last two or three continue across the desktop page.
- Label publication times using `Europe/Skopje`. Show the date on older items and include the year if needed. Label an ingestion time „Додадено во“ or „Додадено на“. Omit unknown dates.
- The latest feed (`/najnovo`) keeps its own grid. The category archive link keeps the active filter.

---

## 9. Imagery

- The Edition lead is cropped to 2.16 on desktop, 1.57 on smaller tablets and 1.65 on phones. Supporting photos are 1.84 on desktop and square on narrower screens. Use `object-cover`.
- `EditionImage` removes failed or undersized photos, including cached images. The lead needs at least 360 × 160 pixels. Supporting photos need 160 × 90. Let the headline carry a story without a suitable image. Keep the text column free of decorative placeholders.
- In other feeds, use `<StoryImage src alt fallback>` from `app/_components/story-image.tsx` to show the branded fallback for missing or failed images.
- Through 720 px, every „Вести“ row, including the final rows, uses a right-aligned 4:3 thumbnail at 29% of the row width, up to 140 px. Let longer headlines wrap below it. Keep the time, publisher and bookmark above the headline. Images under 96 × 64 pixels, missing images and failed requests leave the headline the full width.
- Load the lead eagerly with high priority and all other photos lazily. Use low priority for list thumbnails, asynchronous decoding and `referrerPolicy="no-referrer"`. Use empty alternative text for decorative photos where the adjacent headline names the link.

---

## 10. Voice, tone & microcopy

**Language:** Macedonian, **Cyrillic**. Address the reader informally ("ти/твои"). Warm, energetic, confident; never sensational. **No clickbait headlines.**

**Established lexicon — reuse these exact strings for consistency:**

| Context | Copy |
|---|---|
| Brand tagline | "Твои вести, секој ден" |
| Fresh (<15 min) | **Тазе** |
| Relative time | "пред {n} минути / часа / дена" |
| Compact date outside the Edition | „31 дек. 2026“ / „31 дек. 2026, 11:06“ via `formatDateMk` in `lib/time.ts` |
| Lead source | „Прочитај на {извор}“ |
| First list of stories | „Вести“ on the homepage, the category name on filtered pages |
| Go to the latest feed | „Види ги најновите вести“ |
| Filtered archive | „Сите вести од рубриката“ or „Сите написи“ for the blog |
| Load another batch after an existing list | „Уште вести“ / „Вчитуваме уште вести…“ |
| Sign-in invite | „Најави се за да избереш теми и да зачувуваш вести.“ |
| Sections | „Избор“, „Најново“, „Твои вести“, „Зачувано“, „Архива“ |
| Selection label | „Избор на денот“ on the homepage and „Издвоено“ on category pages |
| Topic selection | „Избери теми што те интересираат“ |
| Retry | „Пробај повторно“ |

Review Macedonian labels in context. Use sentence case and Cyrillic accents such as „Сѐ“ and „нѐ“. Check the first visit, empty states and screen reader labels.

---

## 11. Accessibility

- Every icon-only control needs an `aria-label` (and `sr-only` text where used today).
- **Focus:** visible focus on all interactive elements — yellow ring for inputs (`focus:ring-accent/60`), `focus-visible:outline-[color:var(--ink)]` for buttons. Never remove focus styling.
- **Contrast:** ink-on-paper and black-on-yellow are AA-strong — keep them. Be careful with `text-neutral-400/500` on `#FDFBF7` for anything essential (it's for de-emphasis only).
- **Modals/drawers:** trap `Escape` to close and lock body scroll (`overflow: hidden`) — match existing patterns.
- Respect `prefers-reduced-motion`. Gate looping or large animations with `motion-safe:` or a `no-preference` media query. Keep Cyrillic teaser tracking at 0.12em or less.

---

## 12. Tech notes for implementers

- **Tailwind v4, no config file.** Tokens live in `app/globals.css` — semantic colors via `@theme inline` (`--color-accent`, `--color-link`, `--color-alert`, plus paper/surface/ink/line/muted) and shadow tints as CSS vars (`--shadow`, `--shadow-strong`, `--shadow-alert`). **Apply brand colors through their token utilities** (`bg-accent`/`text-link`) and shadows as `shadow-[<offset>_var(--shadow)]` — **not** raw hex. (The only documented hex exceptions are the soft-yellow glow fills in §3, used inside one decorative gradient.)
- **No component/icon library** — icons are hand-rolled inline SVG (`viewBox="0 0 24 24"`, `strokeWidth={1.5}` for line icons, `fill="currentColor"` for brand glyphs). The signature **ray-burst** lives in `app/_components/ray-burst.tsx` (§6). Keep new icons inline and consistent.
- **No CSS-in-JS, no styled-components.** Utility classes only; shared snippets via small components in `app/_components/`.
- If a value will repeat 3+ times (a new accent, a new shadow), promote it to a token in `globals.css` and document it here rather than copy-pasting arbitrary values. Shared logic does the same — e.g. the teaser helper + recipe live in `lib/teaser.ts` (§4).

---

## 13. Definition of done — design checklist (run before every UI PR)

- [ ] Background is `#FDFBF7`; text is ink/neutral, not pure gray-on-gray.
- [ ] Borders are hard hairlines (`border-black` editorial / `border-neutral-200` soft); **no blurred shadows** — offset-zero-blur only.
- [ ] Brand colors via **tokens** (`bg-accent`/`text-link`), never raw hex. One accent (yellow); blue `text-link` only for interaction; coral `bg-alert` reserved for breaking (not yet used).
- [ ] Headlines = Alegreya (`font-serif`) heavy; teasers via `TEASER_CLASS` from `lib/teaser.ts` (mono, ≤0.12em, `text-muted`); body/UI = Inter. Fonts loaded with the `cyrillic` subset.
- [ ] Hover states lift (`-translate-y`) + grow the offset shadow, or invert to ink/yellow.
- [ ] Looping/large motion is gated for reduced-motion (`motion-safe:` or a `no-preference` block); the ray-burst signature is used intentionally (one memorable spot), not as decoration.
- [ ] Interactive elements have visible focus (yellow ring / black outline) and `aria-label`s on icon buttons.
- [ ] Images: correct aspect ratio, `object-cover`, `referrerPolicy="no-referrer"`, and a `Vibes.mk` placeholder fallback.
- [ ] Copy is Macedonian Cyrillic, informal, reuses the established lexicon (§10); zero clickbait.
- [ ] **Works in both themes:** built with semantic tokens (`bg-paper`/`bg-surface`/`text-ink`/`text-muted`/`border-line`/`bg-accent`/`var(--shadow)`), not hardcoded canvas colors or raw `#000000xx` shadows; text on always-yellow/coral surfaces stays dark; verified by flipping the theme toggle.
- [ ] Reused an existing recipe (§7) or added the new pattern to this doc in the same PR.

---

## 14. Visual references

Screenshots of the canonical states keep this doc honest — capture and drop them in `web/DESIGN_SYSTEM_assets/` and link them here:

- [ ] Edition at 320, 390, 720, 721, 1024 and 1440 px in light and dark. Check the lead with and without a suitable image, centered phone label and headline, separate save and share targets, left-aligned summary and identical story order.
- [ ] A feed card (`/najnovo`) at rest and on hover (the offset-shadow lift).
- [ ] The ray-burst mark at its three sizes (hero eyebrow, section tick, empty state).
- [ ] One **do vs. don't**: token utilities vs. raw-hex literals; teaser at `0.12em` vs. the old wide tracking.

> Until captured, the recipes above plus the live homepage are the reference. Regenerate these after any change to the hero, palette, or signature.

---

_Keep this document alive: when the design evolves, update `DESIGN_SYSTEM.md` in the same commit. A design change that isn't reflected here is a bug._
