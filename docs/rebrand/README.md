# mlz.no rebrand: design spec

Status: **implemented** in 2.0.0 (see the [changelog](../../CHANGELOG.md)).
Where the site differs from this spec, see
[Deviations](#11-deviations-from-the-spec). This folder describes the new
mlz.no: what it says, how it looks and how it behaves. The pages in
[`mockups/`](mockups/) are the visual reference. Open them in a browser and
use the bar at the bottom of each one to move between pages.

| Mockup | Becomes |
| --- | --- |
| [`mockups/index.html`](mockups/index.html) | `/` |
| [`mockups/work-analytics.html`](mockups/work-analytics.html) | `/work/analytics` |
| [`mockups/projects.html`](mockups/projects.html) | `/projects` |
| [`mockups/apps.html`](mockups/apps.html) | `/apps`, deferred (see [3](#3-information-architecture)) |
| [`mockups/now.html`](mockups/now.html) | `/now` |

The mockups are prototypes, not production code. They load fonts from Google
Fonts and use inline `<style>` and `<script>`, which the site's CSP forbids
(see [Implementation](#10-implementation)). Text in `[brackets]` and all build
log entries are placeholders.

Earlier rounds of exploration are kept in
[`explorations/`](explorations/) for the record: three first directions
(`a-editorial`, `b-bento`, `c-terminal`), a typeface comparison
(`a2-explore`), three layouts in the chosen style (`instrument/`), and four
refinements with the research notes (`instrument2/`, research in Norwegian).
Only `mockups/` is binding.

## 1. Goals

1. Answer **"Who is Martin Zachariassen?"** within a few seconds: what he
   does, where, and how to reach him.
2. Show **proof, not claims**: the strongest project first, as a case study
   with a problem, an approach and an outcome.
3. Make **all projects** findable.
4. Feel personal and crafted, not like a template: warm, editorial, quiet.

Non-goals: a blog, a CV page, skill bars, a newsletter platform, tracking of
any kind beyond the existing cookie-free analytics.

## 2. Why this design

The decisions below come from a review of ten well-regarded developer sites
(Brittany Chiang, Lee Robinson, Rauno Freiberg, Paco Coursey, Emil Kowalski,
Josh Comeau, Manuel Moreale, Maggie Appleton, Dave Rupert, Chris Coyier), UX
research on "about" pages, and 2026 design trend reports. Sources are listed
in [`explorations/instrument2/research.html`](explorations/instrument2/research.html).

| Finding | Decision |
| --- | --- |
| The best sites lead with a short first-person role line of fewer than ten words. | The question "Who is Martin Zachariassen?" is a small italic kicker. The headline answers it: *I build software that looks after itself.* (At first: *I build quiet software that respects people.*) |
| Reviewers skim for 6–7 seconds and look at titles most. This figure comes from resume research. | The strongest project goes first, not the newest. The analytics case study sits right under the hero. |
| Most homepages show 3–4 projects, usually as a text list. | The home page shows one case study and three rows, and links to `/projects` for the rest. |
| Photos of real people build trust (NN/g). | A real portrait sits in the hero. |
| "Now" sections are a common sign of a living site. | A dated Now card on home links to a full `/now` page. |
| Short homepages, with detail one click away. | The site has several pages instead of one long one, and every page is built to its own `.html` file (see [Framework](#9-framework-astro)). |
| One clear contact action works better than a row of icons. | One primary "copy email" button, with GitHub and LinkedIn as secondary buttons. |
| Small details are what visitors remember. | Oslo local time in the top bar, coordinates, and a colophon that says "No cookies, no trackers". |
| 2026 trends move away from sterile "clean and competent" towards warm neutrals and oversized serif type next to small text. | A warm paper palette, Instrument Serif display, and Geist / Geist Mono for text and labels. |
| Indie builders get a response by showing real progress. | Apps show status, percentage, a checklist, a target date and a build log. |

## 3. Information architecture

```
/                 Home: hero, selected work, about, contact
/work/<slug>      Case studies: analytics for now; the other projects link
                  to their repositories
/projects         All projects, filterable
/now              What I'm doing now, dated, with an archive
```

Top navigation on every page: **Work** (`/projects`, and also active on
`/work/*`), **Now**, **Contact** (`/#contact`). The `mlz.` logo
links home. The footer repeats the links as a text sitemap.

`/apps` (6.4) and the home page's "Coming next" section are deferred until
there is more than one app, or Lyng is on the App Store: with one app in
TestFlight they would be mostly placeholders. Until then Lyng is mentioned in
About and on the Now card.

A short `/about` page is a planned follow-up once the about text is written.
Home then keeps a single sentence and links to it.

## 4. Visual language

### 4.1 Colour

The palette is warm paper and ink with one violet accent. The light and
dark themes follow `prefers-color-scheme` and can be toggled. Light values:

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `bg` | `#f4f2ee` | `#121214` | Page background |
| `fg` | `#14130f` | `#eceae4` | Primary text, button borders, strong rules |
| `fg-secondary` | `#44413a` | `#b9b6ad` | Body copy, descriptions |
| `fg-muted` | `#6b675d` | `#8d8a82` | Mono labels, metadata, captions |
| `border` | `#d9d5cb` | `#2c2c30` | Hairlines. Decorative, never text. |
| `card` | `#faf8f4` | `#18181b` | Raised surfaces: cards, panels |
| `accent` | `#4d4691` | `#a29aff` | The italic word, links on hover, focus, progress, hover shadow |
| `tint` | `#e4e0f7` | `#25223f` | Visual panels, featured-card wash, selection |

Rules:

- The accent appears in at most **one italic word per heading** and in small
  interactive signals. It is never used for large fills, except the tint
  panels and the chart bars.
- Text colours must reach at least 4.5:1 contrast on `bg` and `card`.
  `bun run brand` enforces it on both surfaces (lowest: `fg-muted`, 5.0:1
  on light `bg`).
- `accent-deep #4d4691` is the current violet and is kept, which ties the
  new look to the old brand. "Ink" (monochrome) and "Clay" (`#a64b24`) were
  explored and rejected.

### 4.2 Typography

| Role | Face | Setting |
| --- | --- | --- |
| Display (h1, h2, project names, big numbers) | **Instrument Serif** 400, roman and italic | `line-height .98`, `letter-spacing -0.022em`, `text-wrap: balance` |
| Body | **Geist** 400/500 | 16px base, 17–19px for ledes, `line-height 1.65`, max 52–60ch |
| Labels, metadata, buttons | **Geist Mono** 500 | 10.5–12px, uppercase, `letter-spacing .12–.14em` |

Scale (fluid with `clamp`):

| Element | Size |
| --- | --- |
| Home h1 | 50 → 124px (`8.6vw`) |
| Page h1 | 52 → 120px (`8.4vw`) |
| Section h2 | 36 → 64px |
| Case h3 / big app name | 34 → 56px |
| List row title | 24 → 32px |
| Kicker (italic serif) | 22 → 30px |

Rules:

- The display face is only ever weight 400. Emphasis is *italic plus
  accent*, never bold.
- The headline is about 4–7× the body size. The contrast between huge serif
  and tiny mono is the signature of the look.
- All three families are OFL and must be **self-hosted** as woff2 in
  `public/brand/fonts/`, replacing Newsreader and IBM Plex Mono.

### 4.3 Shape, space and depth

- Radius is `4px` for buttons, cards and photos, `14–16px` for app cards and
  `26px` for app icons. Pills are fully rounded.
- Container: `max-width 1160px`, side padding `clamp(20px, 4vw, 40px)`.
- Sections: `80px` vertical padding with a 1px `border` rule on top. Strong
  dividers (top of lists, feature cards) use `1.5px fg`.
- Depth is a **hard offset shadow, never blur**: `5px 5px 0 accent` on
  hover, and `10px 10px 0` with the accent at 30% on hero panels. This
  carries over from the current brand.
- The section label column uses mono labels left of the content (`200px`
  on case study and now pages).

### 4.4 Motion

- Easing everywhere is `cubic-bezier(.2,.7,.2,1)`.
- **Rise**: hero elements fade up 10px, 0.9s, staggered by about 0.1s.
- **Reveal**: sections fade up 14px when scrolled into view
  (IntersectionObserver, once).
- Hover on a button moves it −2px, −2px and shows the offset shadow. Hover
  on a list row indents it 12px and colours the title with the accent. Hover
  on an app card lifts it −4px.
- Chart bars grow from the bottom, and the status dot pulses (2.2s).
- `prefers-reduced-motion: reduce` turns off every animation and
  transition, and all content is visible immediately.

## 5. Components

| Component | Look | Behaviour |
| --- | --- | --- |
| **Top bar** | Sticky, 56px, `bg` at 84% with a 10px blur, bottom hairline. Logo `mlz.` (mono 700, accent period), mono nav, Oslo clock, theme toggle. | The active page has an `fg` colour and a 1.5px accent underline. Nav and clock hide below 700px, where the logo and toggle stay. |
| **Button** | Mono uppercase, 1.5px `fg` border. `solid` variant is `fg` fill on `bg` text. | Hover offset shadow. External links end with ↗, internal ones with →. |
| **Copy email** | Solid button `hi@mlz.no ⧉` | Click copies to the clipboard and shows a "Copied" tooltip for 1.4s. Falls back to `mailto:` when the clipboard is unavailable. Reuse `public/js/copy-email.js` and the toast. |
| **Kicker** | Italic Instrument Serif in `fg-secondary` | Static |
| **Pill** | Mono 10.5px, rounded, hairline border, optional pulsing dot | The dot only marks the one thing actively being built. |
| **Feature case card** | 1.5px `fg` border, two columns: text on `card`, visual on `tint`. Problem / Approach / Outcome rows with mono labels. | Stacks below 860px. Primary CTA "Read the case study →". |
| **Project row** | Grid: serif title, description, mono stack right-aligned. 1.5px rule on top of the list, hairlines between rows. | Hover indent and accent title. Single column below 700px. |
| **Now card** | `card` surface, hairline. Mono "Now <label>" and "<month year> →", then one project in the spotlight: app icon, serif name, one line about it, and a stage track (a dot per stage on a line, filled up to the current stage, which has a ring). Two more lines (a label such as "Live", then the project) sit in a `bg` strip under it. Content is `card` in the newest `src/content/now/YYYY-MM.md`: three entries, the first with `name`, `text`, `icon`, `stages` and `stage` (one of `stages`). | The whole card links to `/now`; the name turns accent on hover |
| **Portrait** | 4:5, 1.5px `fg` border, 4px radius | Real photo. Below 860px it shrinks to 110px beside the Now card. |
| **App card (large)** | Icon tile, status pill, serif name, description, milestone checklist (● done / ○ todo), progress bar, target date, "Get early access" | The first (active) app has a 1.5px border and a tint wash. Two columns below 900px. |
| **Progress bar** | 4px track in `border`, fill in `accent` | Has `role="img"` and an `aria-label` such as "62% done" |
| **Build log** | 1.5px vertical rule, a dot per entry (the newest filled with accent), mono date, one line | Newest first. Hand-written for now, and could later be generated from GitHub releases. |
| **Filter chips** | Mono pills | Toggle `aria-pressed` to filter the `/projects` list by category. JS only, and without JS the full list shows. |
| **Footer** | Mono 12px in `fg-muted`: ©, coordinates, a text sitemap, and the colophon "Set in Instrument Serif and Geist. Static HTML on Firebase Hosting. No cookies, no trackers. Visits counted by analytics.mlz.no." | Static |

## 6. Pages

### 6.1 Home `/`

Top to bottom:

1. **Hero**, in two columns (text, then a 300px side column). On mobile the
   text comes first.
   - Kicker: *Who is Martin Zachariassen?*
   - H1: "I build software that looks after *itself*."
   - Lede: "Backend developer in Oslo. I make privacy-first tools, small
     open-source infrastructure and, next, a few apps of my own."
   - Actions: Copy email (primary), GitHub ↗, LinkedIn ↗
   - Side: the portrait, then the Now card
2. **Selected work**: the h2 "Selected *work*" with "All 10 projects →" on
   the right. The feature card for analytics, then three project rows
   (hlekkr, domeneshop-mcp, ip.mlz.no).
3. **About**: the h2 "About *me*" (a "More about me →" link on the right
   once `/about` exists), a big serif statement ("I like the parts of software nobody
   notices until they break, and I like it when *they don't.*"), 2–3
   sentences, and a facts list (Based in, Work, Off hours).
4. **Contact** (`#contact`): a centred "Say *hi.*" at up to 160px, one
   sentence about replying, and the same three actions.
5. Footer

### 6.2 Case study `/work/analytics`

1. Breadcrumb "Work / Case study 01", the h1 `analytics` with *`.mlz.no`*
   in italics, a lede, and the buttons Live demo ↗ and Source ↗.
2. Meta row (5 columns, 2 on mobile): Role, Stack, Year, Status, License,
   between 1.5px rules.
3. Hero visual: a **real dashboard screenshot** in a window frame with an
   offset shadow. A case study without a screenshot has no hero visual.
4. Three sections with a mono label column: **01 Problem**, **02 Approach**
   (a lead paragraph and a decisions table: No cookies, SQLite, 1.1 KB
   script, React dashboard), **03 Outcome** (three stat tiles with real
   numbers, then what was learned).
5. Next case link and "All projects".

Template rule: every case study uses this same structure. When a project's
`url` is the live site, its `source` is the repository: the page then has
"Source on GitHub" and "Open <name>".

### 6.3 Projects `/projects`

The h1 "Everything I've *made*", a lede explaining that ✦ marks a case
study, filter chips (one per category that has a project), the full list of
project rows, and "More on GitHub ↗". The list: analytics.mlz.no ✦,
domeneshop-mcp ✦, dotfiles ✦, ip.mlz.no ✦, mlz.no ✦ and homebrew-tap.

### 6.4 Apps `/apps` (deferred, see 3)

The h1 "Apps in *progress*", one large app card per app, then two columns:
**Build log** and **Hear when they launch**. The launch column has a short
promise ("No newsletter platform and no tracking. Send me an email and I'll
write back once…") and the Copy email button. Early access is a `mailto:`
link with a prefilled subject. Nothing is stored on the site.

### 6.5 Now `/now`

A breadcrumb with a pulsing dot and "Updated <date>", the h1 "What I'm doing
*now*", and a lede that links to nownownow.com. After that come rows with
mono labels: Building, Shipping, Work, Learning, Reading, Off the clock.
"Earlier" lists previous months, each archived as its own page or section.
Update about monthly, and update the Now card on home at the same time.

## 7. Content and voice

- English, first person, plain and understated. No "passionate", no buzzwords.
- One italic accent word per heading, chosen for meaning: *quiet*, *work*,
  *next*, *made*, *progress*, *now*.
- Every project has one sentence that says what it does for someone.
- Every outcome has a number where possible.

Content still needed from Martin:

- [x] A portrait (4:5, natural light)
- [x] 2–3 about sentences
- [x] Real analytics numbers, the year and the license for the case study
- [x] A dashboard screenshot
- [x] The Now entries
- [x] Confirmation of how analytics counts visitors without cookies (the
      case study mentions a daily rotating hash, which must match the code)

## 8. Accessibility

- A skip link to `#main`, landmarks (`header`, `nav`, `main`, `footer`), and
  one `h1` per page.
- Visible focus: a 2px accent outline offset by 3px.
- Decorative visuals have `aria-hidden="true"`. Progress has a text
  equivalent.
- All interactions work with the keyboard. Filters and copy are buttons, not
  divs.
- Without JS, the content is still all there: reveals start visible, the
  full project list shows, and copy falls back to `mailto:`.

## 9. Framework: Astro

The rebrand moves the site from hand-written HTML to **Astro** with static
output. The deployed result is still plain HTML and CSS on Firebase Hosting,
with no server and no client-side framework. What changes is that there is
now a build step.

### 9.1 Why

The same content appears in several places. Projects show on `/` and
`/projects`, apps on `/` and `/apps`, Now on `/` and `/now` with a monthly
archive. Case studies share one template (6.2). Without a build step, that
means either copying content between files by hand or loading it with JS in
the browser. The second breaks the rule that all content is there without JS
(section 8). Every page is rewritten for the rebrand anyway, so switching now
costs almost nothing, while switching later would mean doing the work twice.

Alternatives that were considered and rejected:

| Option | Why not |
| --- | --- |
| Next.js (static export) | Ships the React runtime and inline bootstrap scripts that conflict with `script-src 'self'`. Far more than the site needs. |
| Eleventy / Build Awesome | Technically a good fit, but the project was renamed in March 2026, moved under Font Awesome and is moving towards a paid Pro tier. That uncertainty isn't worth taking on. |
| `bun build ./index.html` | Bundles CSS and JS, but has no templates or data, so it doesn't solve the problem. |
| A home-grown Bun templating script | Ends up as a worse Astro without schemas, a dev server or archive routes. |
| A headless CMS | One author writing monthly doesn't need one. Markdown and YAML in git are enough. |

Astro is MIT-licensed. Its team joined Cloudflare in January 2026, and Astro
says it will keep supporting every deploy target.

### 9.2 Decisions

| Area | Decision |
| --- | --- |
| **Version and mode** | Astro 7, `output: 'static'`, no adapter. Pages are `.astro` components with plain TypeScript in `<script>`, and no UI framework integration (no React, Svelte or Vue). |
| **Runtime** | Node from `mise.toml` (Astro 7 needs Node 22 or later, and the pin is 26). Bun stays the package manager and runner: `bun run dev`, `bun run build`. |
| **Layout** | `src/pages/` for routes, `src/layouts/` and `src/components/` for markup, `src/styles/` for global CSS, `src/scripts/` for behaviour, `src/content/` for data. `public/` keeps only files that are served verbatim: `brand/`, `assets/`, `favicon.ico`, `robots.txt`. |
| **Brand** | `public/brand/` stays where it is. The `/brand/` URLs and the jsDelivr links (`…@brand-vX.Y.Z/public/brand/`) both depend on that path. `bun run brand` keeps writing into it, and the site reads its tokens from `/brand/tokens.css`. |
| **Content** | Content Collections with Zod schemas (`import { z } from 'astro/zod'`) in `src/content.config.ts`:<br>• `projects`: one YAML file with `name`, `description`, `stack`, `category`, `url`, `featured`, `caseStudy`<br>• `apps`: one YAML file with `name`, `description`, `status`, `progress`, `milestones`, `targetDate`, and `log` entries<br>• `now`: one Markdown file per month, where the newest is `/now` and older ones are the archive<br>• `work`: one Markdown file per case study, rendered by a single template<br>A missing or wrong field fails the build. |
| **Markdown** | Plain Markdown, no MDX. A case study's decisions table is a Markdown table. Add MDX only if a case study needs a component. |
| **Styling** | Plain CSS on the brand custom properties, no Tailwind (`brand/tailwind.css` stays an export for other projects). Scoped `<style>` in components is fine, because it is emitted as an external file (see CSP). |
| **CSP** | The header in `firebase.json` stays the only policy, and Astro's CSP meta tag is not used. `build.inlineStylesheets: 'never'`, and script inlining turned off as well (`vite.build.assetsInlineLimit: 0`, confirmed in PR 0: every processed script is emitted as `/_astro/*.js`). Never use `define:vars` or `style=""`, and `is:inline` only on a `<script src>` that must stay unbundled (`theme-init.js`, the analytics script). The JSON-LD `<script type="application/ld+json">` is a data block that `script-src` does not govern. Values like progress widths go through `data-*` attributes or classes. `verify.sh` fails if `dist/` contains an inline `<style>`, a `<script>` without `src` or a `style=` attribute. |
| **URLs** | `build.format: 'file'` and `trailingSlash: 'never'` in Astro, with `cleanUrls: true` in `firebase.json`, so `src/pages/now.astro` → `now.html` → served as `/now`. Settled in PR 0 in the emulator: `/now.html` and `/now/` both 301 to `/now`, an unknown path is still a real 404, and `verify.sh` checks that `/index.html` redirects to `/`. |
| **Caching** | Astro's hashed output under `/_astro/` gets a `public, max-age=31536000, immutable` block in `firebase.json`, after the catch-all. Everything else keeps today's policy. |
| **Fonts** | Plain `@font-face` pointing at `/brand/fonts/*.woff2`, not Astro's Fonts API, because the files are part of the brand contract. Preload the display face from the layout. |
| **Images** | The portrait and the dashboard screenshot go through `astro:assets` (`<Image>`, with AVIF/WebP and fixed dimensions). Icons, social card and brand PNGs stay in `public/`. |
| **Generated files** | `sitemap.xml` and `llms.txt` become endpoints (`src/pages/sitemap.xml.ts`, `src/pages/llms.txt.ts`) built from the collections. No `@astrojs/sitemap`, because it changes the file names that `robots.txt` points at. `404.astro` builds `404.html`. |
| **JS** | Keep it small and progressive: theme, copy email, reveal, filters. One `<script>` per component, bundled by Astro. No view transitions, because their inline scripts break the CSP. |
| **Types** | Astro's `strict` tsconfig. `astro check` runs in CI, which needs `@astrojs/check` and `typescript` as dev dependencies (TypeScript 6: `@astrojs/check` does not support 7 yet). |
| **Lint and format** | Biome stays. Extend `files.includes` to `src/**` and `astro.config.ts`, and turn on `html.experimentalFullSupportEnabled` for `.astro` files. If it turns out to be noisy, fall back to Biome's script-only mode rather than adding Prettier. |
| **CI and deploy** | `ci.yml`, `deploy.yml` and `preview.yml` run `bun run build` before `verify.sh`. `firebase.json` serves `dist/` (`"public": "dist"`), and `dist/` is gitignored. Dependabot's existing `bun` group covers Astro. |

Not added: a UI framework, Tailwind for the site, MDX, a CMS, view
transitions, adapters, Astro DB or Actions. Each would need its own
decision.

### 9.3 Docs to update

"No build step" is written into `CLAUDE.md`, the `package.json` description,
comments in `firebase.json` and `deploy.yml`, and `scripts/verify.sh`. PR 0
updates them. The colophon's "Static HTML on Firebase Hosting" is still true.

## 10. Implementation

Constraints from this repo that the mockups do not yet respect:

- **CSP** (`firebase.json`): `style-src 'self'`, `script-src 'self'
  https://t.mlz.no`, `font-src 'self'`. This rules out inline `<style>`,
  `style=""` attributes, inline `<script>` and Google Fonts. In Astro this
  means the rules in 9.2: styles in `src/styles/` or component `<style>`,
  behaviour in component `<script>` or `src/scripts/`, both emitted as
  external files. Replace per-element `style` (bar heights, animation delays,
  progress widths) with classes or `data-*` attributes read by CSS.
- **URLs**: decided in PR 0 (see 9.2). Pages are routes in `src/pages/`,
  such as `src/pages/work/[slug].astro` and `src/pages/now.astro`.
  `sitemap.xml` and `llms.txt` are generated, and the 404 page is
  `src/pages/404.astro`.
- **Brand**: change colours, fonts and the `fg-muted`, `card` and `tint`
  tokens in `public/brand/tokens.json` only, then run `bun run brand`, which
  regenerates `tokens.css`, `tailwind.css`, `brand.json` and the BRAND.md
  table. This is a visible change, so bump the brand version to **2.0.0** and
  tag `brand-v2.0.0` after merge, because `/brand/` URLs are a public
  contract. The `mlz-design` package follows.
- **Fonts**: add the Instrument Serif (roman and italic), Geist and Geist Mono
  woff2 files with their OFL licence files to `public/brand/fonts/`. Preload
  the display face.
- **Reuse**: `theme-init.js`, `theme-toggle.js`, `copy-email.js`, the toast
  and the motion CSS already exist. Move them into `src/` rather than
  rewriting them. `theme-init.js` must run before first paint, so it stays an
  external file in `public/` that is loaded from `<head>`.
- **Checks**: `bun run lint`, `bun run brand:check`, `astro check`,
  `bun run build`, `scripts/verify.sh` (against `dist/`).

Suggested order, one PR each:

0. Astro scaffold: today's site rebuilt in Astro with the same output.
   `firebase.json` points at `dist/`, the CI and deploy steps are updated,
   URL and CSP rules are settled (9.2), and `verify.sh` is green. No visual
   change.
1. Brand v2: tokens, fonts, regenerated files
2. Shared layout and components: bar, buttons, rows, footer, motion
3. Home
4. `projects` and `work` collections, `/projects` and `/work/analytics`
5. `apps` and `now` collections, `/apps` and `/now` with archive
6. Generated sitemap and `llms.txt`, 404 page, release

## 11. Deviations from the spec

What shipped in 2.0.0 differs from the sections above in these ways. The
sections themselves are left as they were approved.

- **Selected work** on the home page is a carousel of all the case studies,
  rotating on its own with a stop button, rather than one feature card and
  three project rows. On a touch screen a swipe or a tap stops it.
- **Four case studies** instead of one: domeneshop-mcp, analytics.mlz.no,
  dotfiles and ip.mlz.no, in the order of `projects.yaml`. A case study
  without a screenshot can show a replayed assistant session or terminal
  run in the window frame instead.
- **hlekkr** is not on the site, and the project list is the six projects in
  6.3, without a `featured` field.
- **`/apps`** and the `apps` collection are still deferred (see 3), and so is
  **`/about`**. About on the home page is a quote, the story and a list of
  facts.
- **The Now card** shows the project in the spotlight with its stage
  (Prototype, TestFlight, App Store) and two lines under it, from the
  `card` field of the newest /now entry.
- **The lede and job title** read "Backend developer and architect", and
  the facts list has more rows than Based in, Work and Off hours.

### Changed after 2.0.0

From the UI refresh in
[#134](https://github.com/martinzachariassen/mlz-no/issues/134):

- **The menu** has About and is there on phones too, where the mark replaces
  the lockup. **The hero** starts with the portrait, name and role on a phone,
  and the email button says "Copy hi@mlz.no".
- **The text** was rewritten in
  [#135](https://github.com/martinzachariassen/mlz-no/issues/135). The headline is
  "I build backend systems and keep them *running*.", and `/projects` is "Things
  I've *made*".
- **Selected work** is one lead project and a card for each of the others,
  all visible at once, instead of a carousel. Nothing moves by itself; the
  lead's session replays on request.
- **Now** is its own section on the home page, after the hero, with three
  lines beside the project in the spotlight.
- **About** starts with the way here in four steps, which replace the list of
  facts, and **contact** is one compact row.
- **Case studies** open with a short version: problem, approach, outcome and
  the three stats. Three decisions are shown and the rest are folded, and
  every case study links to the previous and the next.
- **`/projects`** is three groups, in progress, in use and small parts,
  without a filter, and every row says where it leads.
- **404** links to Work, Now and Home.
