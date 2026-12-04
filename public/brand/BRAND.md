# mlz brand

The colours, type, logo, shape and motion of [mlz.no](https://mlz.no). The
site uses these exact files, so it is the reference rendering.

- Guide (this file): <https://mlz.no/brand/BRAND.md>
- Manifest of every file and URL: <https://mlz.no/brand/brand.json>
- Tokens (source of truth, W3C Design Tokens): <https://mlz.no/brand/tokens.json>
- Source: [`public/brand/`](https://github.com/martinzachariassen/mlz-no/tree/main/public/brand)
  in `martinzachariassen/mlz-no`

**Don't invent colours, fonts or logo variants.** If something is missing, add
it to `tokens.json` in the source repo.

## Pointing tools and agents at the brand

Paste this into `CLAUDE.md`, `AGENTS.md` or a README:

```md
## Brand
Follow the mlz brand: https://mlz.no/brand/BRAND.md (read it before any UI work).
- CSS: link https://mlz.no/brand/tokens.css and use its variables (--bg, --fg, --accent, --font-sans, …).
- Tailwind v4: vendor https://mlz.no/brand/tailwind.css (curl) and @import it.
- Hex colours, font files and every logo URL: https://mlz.no/brand/brand.json.
- Don't invent colours, fonts or logo variants.
```

What to use for what:

| You need | Use |
| --- | --- |
| Colours, fonts, radius, easing in CSS | `tokens.css` (`<link>`), variables in [Colour](#colour) |
| The same in Tailwind v4 | `tailwind.css`, vendored ([Tailwind](#tailwind-css-v4)) |
| Values in code, native apps, design tools | `brand.json` (hex) or `tokens.json` (full source) |
| Logo, favicon, app icon | [`logo/`](#logo) files, listed in `brand.json` → `logo` |
| How things should look and move | This guide

## Quick start

### Plain CSS (live)

```html
<link rel="stylesheet" href="https://mlz.no/brand/tokens.css" />
```

This gives you the `@font-face` rules (fonts load from mlz.no, CORS-enabled)
and the variables in the table below. Then use them:

```css
body {
  background: var(--bg);
  color: var(--fg);
  font-family: var(--font-sans);
}
```

Files under `/brand/` are cached for an hour, so a change is picked up within
the hour.

### Pin a version

Live is the default. To freeze on a known version, use the git tag
through jsDelivr (it also sends CORS headers, so the fonts work):

```html
<link
  rel="stylesheet"
  href="https://cdn.jsdelivr.net/gh/martinzachariassen/mlz-no@brand-v2.0.0/public/brand/tokens.css"
/>
```

Any file works the same way: replace `https://mlz.no/brand/` with
`https://cdn.jsdelivr.net/gh/martinzachariassen/mlz-no@brand-vX.Y.Z/public/brand/`.
The current version is in `brand.json` → `version`.

### Tailwind CSS v4

Tailwind can't process `@theme` from a remote URL, so vendor the preset and
re-run the `curl` whenever you want the latest baseline:

```sh
curl -o src/mlz-brand.css https://mlz.no/brand/tailwind.css
```

```css
@import "tailwindcss";
@import "./mlz-brand.css";
```

You get `bg-bg`, `bg-card`, `bg-tint`, `text-fg`, `text-fg-secondary`,
`text-fg-muted`, `border-border`, `text-accent`, `font-display`,
`font-sans`, `font-mono`, `rounded-brand`, `ease-brand`, and a `dark:` variant that follows
`data-theme="dark"` (see [Theme](#theme)). Colours are CSS variables
underneath, so switching theme needs no `dark:` classes at all.

### JavaScript / native / anything else

```js
const brand = await (await fetch("https://mlz.no/brand/brand.json")).json();
brand.colors.dark.bg; // "#121214"
```

`brand.json` has hex values per theme, font file URLs and every logo file.
`tokens.json` has the full source in
[DTCG](https://www.designtokens.org/tr/drafts/format/) format (OKLCH plus hex)
for token tools such as Style Dictionary.

## Colour

Two themes, light and dark, defined in OKLCH: warm paper and ink (hue ~88)
in light, a neutral near-black (hue 286) in dark, and one violet accent (285)
in both.

<!-- tokens:start -->
| Token | Light | Dark | Contrast on bg (light / dark) | On card | Use |
| --- | --- | --- | --- | --- | --- |
| `--bg` | `#f4f2ee` · `oklch(0.961 0.005 85)` | `#121214` · `oklch(0.181 0.004 286)` | — / — | — / — | Page background. |
| `--fg` | `#14130f` · `oklch(0.185 0.007 95)` | `#eceae4` · `oklch(0.936 0.008 91)` | 16.6:1 / 15.6:1 (text, ≥ 4.5 enforced) | 17.5:1 / 14.7:1 | Primary text, the logo mark, button borders, strong rules. |
| `--fg-secondary` | `#44413a` · `oklch(0.375 0.012 88)` | `#b9b6ad` · `oklch(0.775 0.013 92)` | 9.1:1 / 9.2:1 (text, ≥ 4.5 enforced) | 9.6:1 / 8.7:1 | Body copy and descriptions. |
| `--fg-muted` | `#6b675d` · `oklch(0.513 0.016 89)` | `#8d8a82` · `oklch(0.633 0.012 90)` | 5.0:1 / 5.4:1 (text, ≥ 4.5 enforced) | 5.3:1 / 5.1:1 | Mono labels, metadata, captions. |
| `--border` | `#d9d5cb` · `oklch(0.873 0.014 89)` | `#2c2c30` · `oklch(0.293 0.008 286)` | 1.3:1 / 1.3:1 | 1.4:1 / 1.3:1 | Hairlines and dividers. Decorative, never text. |
| `--card` | `#faf8f4` · `oklch(0.98 0.006 85)` | `#18181b` · `oklch(0.21 0.005 286)` | — / — | — / — | Raised surfaces: cards and panels. Text on it passes AA too. |
| `--tint` | `#e4e0f7` · `oklch(0.916 0.031 294)` | `#25223f` · `oklch(0.27 0.053 287)` | 1.2:1 / 1.2:1 | 1.2:1 / 1.2:1 | Violet wash: visual panels, the featured card, selection. Never text. |
| `--accent` | `#4d4691` · `oklch(0.44 0.12 285)` | `#a29aff` · `oklch(0.74 0.16 285)` | 7.2:1 / 7.7:1 (text, ≥ 4.5 enforced) | 7.6:1 / 7.3:1 | The one violet: the italic word in a heading, links on hover, focus, progress, hover shadows. |
| `--glitch-2` | `#c94c18` · `oklch(0.58 0.17 40)` | `#ec6d3d` · `oklch(0.68 0.17 40)` | 4.1:1 / 6.1:1 | 4.4:1 / 5.8:1 | Warm counterpart to accent, only in the glitch effect. |
<!-- tokens:end -->

Rules:

- The page is paper and ink; the accent is a **detail**: at most one italic
  word per heading, plus small interactive signals (links on hover, focus,
  progress, hover shadows, the period in “mlz.”). Never a large fill.
- `--tint` is the one exception to that: a violet wash for visual panels,
  the featured card and `::selection`. Never text.
- `--card` is for raised surfaces (cards, panels) on `--bg`.
- `--glitch-2` exists only for the glitch effect. Don't use it as a second
  accent.
- Text uses `--fg`, `--fg-secondary`, `--fg-muted` or `--accent`; all four pass
  WCAG AA (≥ 4.5:1) on both `--bg` and `--card` in both themes, and the
  generator refuses tokens that don't. `--border` is for hairlines, never
  text.
- Other tints are mixed from tokens instead of new colours, e.g.
  `color-mix(in oklch, var(--fg) 9%, transparent)` for a hover background.

## Theme

The dark values apply when `<html data-theme="dark">`. Set the attribute
before first paint from the stored choice, else the system preference, so
there's no flash. mlz.no's
[`theme-init.js`](https://github.com/martinzachariassen/mlz-no/blob/main/public/theme-init.js)
is the reference: a blocking script in `<head>` that sets `data-theme`, keeps
`<meta name="theme-color">` in sync (`#f4f2ee` light, `#121214` dark) and
stores an explicit choice in `localStorage.theme`. Without any script the
page stays light.

## Typography

| Role | Face | Settings |
| --- | --- | --- |
| Display: h1, h2, project names, big numbers | Instrument Serif 400, roman and italic | `var(--font-display)`, line-height 0.98, `letter-spacing: -0.022em`, `text-wrap: balance` |
| Body | Geist 400/500 | `var(--font-sans)`, 16px base (17–19px for ledes), line-height 1.65, max 52–60ch |
| Labels, metadata, buttons | Geist Mono 500, uppercase | `var(--font-mono)`, 10.5–12px, `letter-spacing` 0.12–0.14em |
| Wordmark “mlz.” | Geist Mono 700 | `letter-spacing: -0.03em`, the period in `--accent` |

The display face is only ever weight 400: emphasis is *italic plus
`--accent`*, never bold. Headlines are about 4–7× the body size, and that
contrast between a huge serif and tiny mono is the signature of the look.

Instrument Serif ships 400 roman and italic; Geist and Geist Mono ship as
variable fonts (100–900). All three are under the SIL Open Font License (see
`fonts/`).

## Shape and motion

- Radius: `var(--radius)` (4px) on buttons and boxes. Nothing rounder.
- Borders: `1.5px solid var(--fg)` for controls, `1px solid var(--border)`
  for dividers.
- Hover on a control: a hard offset shadow `5px 5px 0 0 var(--accent)`, no
  blur. Gate hover styles in `@media (hover: hover)`.
- Focus: `outline: 2px solid var(--accent); outline-offset: 3px`.
- One easing curve for everything: `var(--ease)`,
  `cubic-bezier(0.2, 0.7, 0.2, 1)`.
- Entrances: “rise”, 0.9s, from `opacity: 0; translateY(8px)`, staggered.
- Respect `prefers-reduced-motion: reduce` by cutting animations and
  transitions to ~0.

## Logo

The logo is the crown mark: an M in a rounded square (32 × 32 grid,
radius 6). It lives in
[`martinzachariassen/mlz-crown-mark`](https://github.com/martinzachariassen/mlz-crown-mark)
and the files here are copied from it unchanged (see its guide for
construction, clear space and do/don't). Its colours and the Space Mono
wordmark are its own and don't follow the site tokens.

| File | Use |
| --- | --- |
| [`logo/crown-lockup-horizontal-light.svg`](https://mlz.no/brand/logo/crown-lockup-horizontal-light.svg) | Mark + “mlz.” for light backgrounds. The header logo. |
| [`logo/crown-lockup-horizontal-dark.svg`](https://mlz.no/brand/logo/crown-lockup-horizontal-dark.svg) | Same, for dark backgrounds. |
| `logo/crown-icon-{light,dark}.svg` | Favicon and app icon. |
| `logo/crown-icon-mono-{dark,light}.svg` | Single-ink badge with a transparent M. |
| `logo/crown-icon-social-{light,dark}.svg` | Avatars that get circle-cropped. |
| `logo/crown-mark-{dark,light,accent}.svg` | The M without the badge. |
| `logo/png/mark-{dark,light}-{64,256,512,1024}.png` | Raster mark. Not yet re-rendered from the crown files. |
| `logo/png/lockup-{dark,light}@2x.png` | Raster lockup. Not yet re-rendered from the crown files. |

Use the file that matches the surface, and switch on the page theme the way
the header does: both images in the page, one hidden by `data-theme`.

Rules:

- Use the files as they are: don't redraw, stretch, rotate, outline, add
  effects or recolour them.
- Minimum size 16px. Keep clear space of at least one leg of the M (4.5 of
  32 units) on every side.

## Favicon and app icon

```html
<link rel="icon" href="https://mlz.no/brand/logo/crown-icon-light.svg" type="image/svg+xml" media="(prefers-color-scheme: light)" />
<link rel="icon" href="https://mlz.no/brand/logo/crown-icon-dark.svg" type="image/svg+xml" media="(prefers-color-scheme: dark)" />
<link rel="apple-touch-icon" href="https://mlz.no/brand/logo/png/mark-dark-256.png" />
<meta name="theme-color" content="#f4f2ee" media="(prefers-color-scheme: light)" />
<meta name="theme-color" content="#121214" media="(prefers-color-scheme: dark)" />
```

Copy the files into your project instead of hotlinking if you want the icon
to keep working offline or under a strict CSP.

## Changing the baseline

In `martinzachariassen/mlz-no`:

1. Edit `public/brand/tokens.json` (OKLCH components).
2. Run `bun run brand`. It fills in hex, checks contrast, and regenerates
   `tokens.css`, `tailwind.css`, `brand.json` and the table
   above. CI fails if they're out of date. If `fg` or the mark changed, also
   run `bun run brand:png` (macOS + Chrome) to re-render the PNGs.
3. Bump `$extensions["no.mlz"].version` in `tokens.json` for a breaking or
   visible change, merge, then tag `brand-vX.Y.Z` for pinned consumers.
