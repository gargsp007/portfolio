# Design System v2 — Sparsh Garg Portfolio

Bold, image-led, light-theme editorial portfolio system using flat color blocks. Built with Vite, React (JSX), Tailwind CSS v4, `react-router-dom`, `motion`, and `lenis`.

---

## 1. Theme & Color Tokens

**Light theme only.** No dark sections, no dark mode, no dark backgrounds anywhere. **Text on color blocks is always `ink` (`#1A1916`), never white.**

| Token | Hex | Role |
| --- | --- | --- |
| `--paper` / `bg-paper` | `#F5F2EA` | Primary page background |
| `--sand` / `bg-sand` | `#E9E3D4` | Alternate section background & placeholder panel |
| `--ink` / `text-ink` | `#1A1916` | Primary text, headings, and text on all color blocks |
| `--mute` / `text-mute` | `#5E5C52` | Secondary text and labels (allowed ONLY on `paper` and `sand`) |
| `--rule` / `border-rule` | `#D8D2C2` | 1px hairline rules and figure borders |
| `--coral` / `bg-coral` | `#E8553A` | Flat color block (hero, contact, MediFlow) & hover fill |
| `--saffron` / `bg-saffron` | `#F2C14E` | Flat color block (No Onion No Garlic, Facts Row 2) |
| `--sage` / `bg-sage` | `#CBD8BE` | Alternate flat color panel (Ticker, Roles Explorer, Facts Row 3) |

Minimum sizes: label metadata `12px` (`13px` preferred), secondary Hanken copy `15px`, body `17–18px`.

### Contrast Verification (WCAG 2.1 AA >= 4.5:1)

- `ink` (`#1A1916`) on `paper` (`#F5F2EA`): **15.71:1**
- `ink` (`#1A1916`) on `sand` (`#E9E3D4`): **13.73:1**
- `ink` (`#1A1916`) on `coral` (`#E8553A`): **4.85:1**
- `ink` (`#1A1916`) on `saffron` (`#F2C14E`): **10.48:1**
- `ink` (`#1A1916`) on `sage` (`#CBD8BE`): **11.81:1**
- `mute` (`#5E5C52`) on `paper` (`#F5F2EA`): **6.00:1**
- `mute` (`#5E5C52`) on `sand` (`#E9E3D4`): **5.24:1**
- `paper` (`#F5F2EA`) on `ink` (`#1A1916`): **15.71:1**

---

## 2. Typography

Self-hosted via `@fontsource`:

- **Display (`--font-display`)**: `Bricolage Grotesque Variable` (`@fontsource-variable/bricolage-grotesque`), weights `600`–`800` (with weight contrast e.g. `800` vs `300`), `letter-spacing: -0.03em`, `line-height: 0.85`–`1.05`, `text-wrap: balance`.
- **Body (`--font-body`)**: `Hanken Grotesk` (`@fontsource/hanken-grotesk`) — `17px`–`18px`, `line-height: 1.6`, `max-width: 62ch`, `text-wrap: pretty`, `p + p { margin-top: 1.25em; }`.
- **Labels (`--font-label` / `.label`)**: `Geist Variable` (`@fontsource-variable/geist`) — weight `500`, normal width, `text-transform: uppercase`, `letter-spacing: 0.08em`, `12–13px` (never below `12px`), `line-height: 1.4`, `tabular-nums`, `ink` on color blocks (`mute` only on `paper` and `sand`). Used **only** for real metadata (dates, status, section numbers, labels).

---

## 3. Section Patterns

### Hero (Full-Bleed Single-Viewport on Paper, Merged Nav & Centered Headline)
- Full-bleed directly on `paper` (`#F5F2EA`), `height: 100svh` (`100vh` fallback), `overflow: hidden`, with **no** panel, border, radius, card, or colored block.
- **Merged 3-part Nav**: `"Sparsh Garg"` (`Bricolage 700`, `16–18px`) left; four links `"Work"`, `"Experience"`, `"Resume"`, `"About"` (`Hanken 15px` uppercase, `1px` left-to-right `250ms` wiping underline on hover) truly centered in `.editorial-container`; `"Contact me"` (`mailto:`) plain text link right. No active underline while the hero is in view; after scrolling past the hero, `TopNav` transitions to a fixed slim `paper` bar with a `1px` `rule` hairline below.

### Resume & Contact Routes (`/resume`, `/contact`)
- `/resume`: `RESUME` label, `h1` `"Resume"` (`Bricolage 800`), subtitle, build-computed PDF size + modified date, `"Download PDF"` + `"Open in new tab"` buttons (plus optional `.docx` link); desktop/tablet inline `<object type="application/pdf">` inside `#FFFFFF` frame (`max-w-[960px]`); mobile stacked buttons + `public/resume-preview.webp` preview.
- `/contact`: `CONTACT` label, `h1` `"Get in touch."`, email-first left column (`mailto:`, `"Copy email"`, sage-hover `LinkedIn`/`GitHub`/`Resume` channel rows, `Asia/Kolkata` live time + availability), sticky right `coral` `"Write a message"` helper (client-side `mailto:`, `"Copy message"`, and Gmail compose link only; never submits over the network, never invents contact details, response times, or phone/calendar links), and `sand` closing band (`"View the work"`, `"Read the resume"`).
- Hero desktop `"Contact me"`, fixed bar `"Contact"`, mobile menu `"Contact"` (`05`), and footer `"Contact"` all route to `/contact`; standalone subpages show `"Back to index"` left and their route label right.

### Figures, Captions & Hover Affordances
- No figure captions, no `FIG.` numbering, and no `"Screenshot pending"` text on images or diagrams; `<figure>` keeps `aria-label` and `<img>` keeps descriptive `alt` text.
- No arrow characters (`→`, `↗`, `↓`, `←`, `↑`) in buttons or links.
- Filled buttons fill `coral` with `ink` text on hover; outlined buttons fill `ink` with `paper` text on hover; text links use a `1px` left-to-right `250ms` underline wipe on hover and focus.

---

## 4. Motion System (`src/lib/motion.js`)

- **Tokens**: `EASE = [0.22, 1, 0.36, 1]`; `DURATION = { fast: 250ms, base: 600ms, slow: 900ms }`; `STAGGER = { lines: 90ms, words: 40ms, letters: 30ms, rows: 90ms }`; `VIEWPORT = { once: true, amount: 0.25, margin: "0px 0px -10% 0px" }`.
- **Allowed Properties**: `transform`, `opacity`, `clip-path`, `color` only. Never animate `width`, `height`, `top`, `left`, `margin`, or `filter`.
- **No Scroll-Jacking**: Native scroll via Lenis on fine-pointer non-reduced-motion desktop; no scroll-snap, no blocking or hijacking native scroll, no pinned sections that halt scroll.
- **Motion Levels (`useMotionLevel()`)**:
  - `"full"`: Desktop (`>= 768px`, fine pointer, no reduced motion) — all scroll-linked effects active (Hero exit parallax/spread, Work stack compression `0.96 / -12px`, velocity-coupled Ticker up to `2.5x` with directional reversal, `ImageFrame` `1.12 -> 1` scrub, `ScrubWords` color scrub, `ScrollProgress`).
  - `"lite"`: Narrow (`< 768px`) or coarse pointer — Hero headline `-6svh` only, Work stack scale `0.98`, Ticker constant speed, `ImageFrame` `1.08 -> 1`.
  - `"none"`: `prefers-reduced-motion: reduce` — all scroll-linked effects disabled, all reveals immediate, `ScrollProgress` hidden, Ticker renders static wrapped list.
- **Per-Section Behaviors**:
  - `Hero`: scroll-linked headline `-12svh` and fan `+6svh` with up to `24px` outward card spread across first `100svh`.
  - `FactsStrip`: numerals rise from mask (`90ms` row stagger); labels fade up `120ms` later.
  - `Work`: `SplitLines` heading; sticky panels compress smoothly as next panel travels `70svh`; images use `ImageFrame`.
  - `TextTicker`: velocity-coupled horizontal loop (`2.5x` max, eases back to base direction within `600ms` when stopped).
  - `Experience` / `Skills`: `SplitLines` headings, `DrawRule` hairlines, `-24px` horizontal slides with `90ms` row stagger.
  - `About`: `ScrubWords` pull sentence (`mute` `#5E5C52` -> `ink` `#1A1916`), two-column `align-items: start` grid with natural-proportion uncropped `ImageFrame` (`scrub={false}`) portrait on the left (`cols 1–6` desktop, sticky at `96px` when shorter than the right column) and sage `"Right now"` panel on the right (`cols 8–12` desktop). Portraits and photos of me are never cropped or zoomed: natural aspect ratio, no `object-fit: cover`, no inner scale scrub.
  - **Scroll Margin**: All section IDs (`#work`, `#experience`, `#skills`, `#about`, `#contact`, `#roles-and-access`, `#my-contribution`) use `scroll-margin-top: 96px` so headings and labels never tuck under the fixed navigation bar.
  - `Contact` / `Footer`: `SplitLines` words on Contact headline, staggered rows + `DrawRule`, `"More ways to reach me"` (`17px` `ink` underlined link with wipe hover). Footer on `sand` (`#E9E3D4`) with top standard section padding, `nav` row (`Work`, `Experience`, `Resume`, `About`, `Contact` in `13px` Geist label style with `250ms` wipe underline and `aria-current="location"` active underline), `32px` gap to full-container-width fitted `"Sparsh Garg"` (`Bricolage 800`, `-0.035em` tracking, `0.85` line-height, `-0.03em` optical left offset, `0.2em` descender padding, `14% ink`, letter-staggered reveal), `24px` to `DrawRule`, `20px` to `mute` credit line (`5.24:1` contrast on `sand`, 2 lines on mobile `8px` apart), and `32px + safe-area` bottom padding.
  - Case studies & `/resume`: `SplitLines` headings, `ImageFrame` figures (no inner scale on `/resume` PDF `<object>`), staggered contribution/challenge rows, `900ms` SVG `pathLength` stroke draw on Architecture & ER diagrams.
- **Centered Headline (`<h1>`)**: `<span className="sr-only">Sparsh Garg, </span>` + `"FULL STACK"` / `"DEVELOPER."` (`Bricolage 600` uppercase, `min(8vw, 12svh)` desktop, `min(8vw, 11svh)` tablet, `min(12vw, 8svh)` mobile) with `700ms` masked line rise (`90ms` stagger).
- **Two Tiny Lines**: `heroShort` (`Hanken 15px`) and `(OPEN TO INTERNSHIPS, REMOTE OR ON-SITE)` (`12px` label) centered as a pair (`48px` gap desktop, `12px` stacked mobile).
- **Photo Fan & Flanking Name**: Centered `4:5` cards (`min(17vw, 27svh)` desktop, `min(26vw, 25svh)` tablet), bottom cropped ~`8%` below viewport edge, flanked by `aria-hidden` `"SPARSH"` (left) and `"GARG"` (right) in `Bricolage 300`. Desktop/tablet: hover/focus/tap brings card forward (`0deg`, `scale: 1.06`, `-20px` Y).
- **Mobile Hero Stage (`< 768px`)**: Flex column filling `100svh` (`min-height: 600px`, unlocked on landscape `< 500px` height) with top-to-bottom order: Nav row (`20px` top) -> Headline (`24px`) -> Small lines (`16px`) -> Name Masthead (`SPARSH` / `GARG` `Bricolage 300`, `<= 0.82×` headline size, `>= 26px`, + `1px` `28% ink` hairline, `24px` below small lines) -> Centered Photo Pair Stage (`flex: 1`, `container-type: size`, `W = min(100cqw / 1.76, 80–90cqh / 1.25)`, `>= 120px`, `~26%` overlap with `mobileObjectPosition` keeping `>= 85%` of each face uncovered, tap + `40px` swipe) -> Bottom-pinned CTA Row (`"View case studies"` + `"Resume"`, `20px` above `calc(24px + env(safe-area-inset-bottom))`).
- **Animated Mobile Menu (`TopNav.jsx`)**: Rolling `"Menu"`/`"Close"` mask button pinned above the overlay; open sequence wipes coral (`500ms`) then paper (`600ms`, `120ms` offset) with masked `Bricolage 800` links (`01`–`05`), `DrawRule` hairlines, and staggered `"SAY HELLO"` footer; close fades content (`150ms`) and wipes paper up (`400ms`). Locks scroll via `Lenis.stop()`, `overflow: hidden`, `scrollbar-gutter: stable`, and `inert`/`aria-hidden` on background.

### Facts Strip (Interactive Expanding Rows)
- Three full-width hairline-ruled rows (`6`, `5`, `1`) on `paper` — never cards.
- One row open at a time (Row 1 open on load). Desktop hover/focus opens after `120ms` intent delay; click/tap/Enter/Space toggles.
- Open row wipes in a flat brand background (`coral`, `saffron`, `sage`) left-to-right via `clip-path` (`450ms`), and reveals detail copy + link via `grid-template-rows: 0fr -> 1fr`.

### Tech-Stack Ticker
- Full-bleed `sage` band with `border-ink/30` hairlines above and below, `32px` vertical padding, `96px` bottom margin.
- Derived strictly from `"Regularly used"` skills in `content.js` (no `[PENDING]` items).
- **No `/` separators**: items are separated by `14px` solid `ink` or `coral` squares, with `12px` label category superscripts above-left of each name.
- Screen readers get a semantic `.sr-only` `<ul>`; animated tracks are `aria-hidden="true"` and degrade to a static wrapped line under `prefers-reduced-motion`.

### Opening Loading Screen ("Layered Curtain")
- **Concept & Switch**: Controlled by `ENABLE_LOADER` in `src/data/config.js` (`true` by default; when `false`, `#loader` is removed immediately with no inert state). Three stacked flat layers inside `#loader` (`100dvh`, `z-index: 9999`): FRONT `paper` (`#F5F2EA`, `z-index: 2`) with equal outer padding `P = clamp(20px, 2vw, 32px)` on all four sides (`+ env(safe-area-inset-bottom)` at bottom); MIDDLE `sand` (`#E9E3D4`, `z-index: 1`); and EDGE `coral` (`#E8553A`, `6px` desktop / `5px` mobile) created only on the front layer's bottom edge during the exit wipe.
- **Instant First Paint, Ink-Aligned Fit & Top Row**: `Bricolage Grotesque` and `Geist` woff2 fonts are preloaded in `<head>`. Top row has `"PORTFOLIO, 2026"` (left, `-20px` slide + opacity `450ms`), `"FULL STACK DEVELOPER"` from `content.js` (`>= 768px` centered, opacity-only `450ms`, hidden if `< 24px` clearance from side labels), and `"JODHPUR, INDIA"` (right, `+20px` slide + opacity `450ms`). `"Sparsh Garg"` (`1` line `>= 768px`, `2` lines `< 768px`) is fitted by canvas ink bounds (`actualBoundingBoxLeft` / `actualBoundingBoxRight`) so `"S"` and `"g"` ink sit at `P` and `vw - P`, with `0.08em` horizontal and `0.24em` bottom mask padding so no glyph is clipped. A `1px` `ink/28` `.loader-hairline` sits `14px` below the lowest descender (`actualBoundingBoxDescent`) and `P` above the bottom edge, drawing `scaleX(0 -> 1)` over `600ms` at `100ms`.
- **When It Shows & Skips**: Shows once per session in production (`sessionStorage["sg-loader-seen"] = "1"` set on exit; ignored in `vite dev`; if storage fails, shows once per load on `/` only). Skips with zero flash when `ENABLE_LOADER=false`, `sg-loader-seen` exists (prod), `prefers-reduced-motion: reduce`, hash URL, restored scroll `> 80px` after load, bfcache (`pageshow` `event.persisted`) or back/forward navigation, 404 route, or `?loader=0`. `?loader=1` forces it for QA.
- **Staged Exit, Page Rise & Hero Handoff**: Holds until page ready (`window` `load`, fonts or `300ms`, first two `heroImages` decoded) AND `>= 450ms` readable hold after the last letter finishes (`1800ms` hard cap; interaction skip after `600ms` grace). On exit: (`0ms`) letters rise out (`400ms`, `20ms` stagger) and labels/hairline fade (`200ms`); (`150ms`) front `paper` layer wipes up (`650ms`) led by the `coral` edge while the Hero/main wrapper rises `8svh -> 0` (`5svh` mobile) over `900ms` (transform cleared on completion); (`270ms` desktop / `250ms` mobile) `sand` middle layer wipes up (`650ms`). Dispatches `"loader:done"` at sand wipe `+ 150ms` (`~420ms` after exit start) so Hero reveals nav (`250ms`) + headline (`700ms`), then cards (`90ms` stagger), then name words, small lines, and buttons (`6s` failsafe).

### Experience (`02 / EXPERIENCE`)
- Quiet editorial layout on `sand`: one `h2` role headline (`Bricolage 800` on two balanced lines), one `Hanken 18px` meta line (`Company, City · Mode · Period`), one `1px` `rule` hairline, two columns below (sticky left summary + underlined text link; right `WHAT I WORKED ON` with three hairline-ruled grouped rows), and one full-width `21:9` (`4:3` mobile) project image linking to `/work/mediflow`.
- Never show a photo that includes another company's branding.

---

## 4. Hard Ban List

- No gradients or gradient text
- No glow, blur, or glassmorphism
- No shadows
- No emoji
- No pills, status-dot pills, or badges above headlines
- No hype words (`passionate`, `crafting`, `seamless`, `robust`, `cutting-edge`, `innovative`, `scalable solutions`)
- No icon-in-a-box
- No equal 3–4 card grids
- No fake stats, fake client logos, or testimonials
- No count-up animations
- No cursor followers, tilt, parallax, particles, or 3D
- No rotating circular text badges, stickers, or stamp graphics
- No device mockups or typing effects
- No coral or colored hero background
- Never show a photo that includes another company's branding
- No background shapes, arcs, glows, patterns, or textures
- No blend modes, filters, or masks on photos
- No dark mode or dark sections
- No `Inter`, `Roboto`, or `Space Grotesk`
- No default Tailwind `purple` / `indigo`
