<p align="center">
  <a href="https://mlz.no">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/assets/banner-dark.png" />
      <img src=".github/assets/banner-light.png" alt="The mlz.no homepage: the mlz. logo and a theme toggle in the top bar, &quot;Martin Zachariassen&quot; in large italic serif type, the line &quot;Senior Software Developer / Oslo, Norway&quot; beneath it, a short intro about building backend systems, GitHub, LinkedIn and Email buttons, and a footer with the copyright and the coordinates 59°N · 10°E" width="100%" />
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://github.com/martinzachariassen/mlz-no/actions/workflows/ci.yml"><img src="https://github.com/martinzachariassen/mlz-no/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/martinzachariassen/mlz-no/releases/latest"><img src="https://img.shields.io/github/v/release/martinzachariassen/mlz-no" alt="Latest release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/martinzachariassen/mlz-no" alt="License: MIT"></a>
</p>

**The source for [mlz.no](https://mlz.no), Martin Zachariassen's personal
homepage.** One static page, built with [Astro](https://astro.build) into
plain HTML and CSS, with no server and no client-side framework. Firebase
Hosting serves the build output in `dist/`.

Because nothing runs per request, all hardening (CSP, HSTS, cache-control)
lives in [`firebase.json`](firebase.json) instead of code, and a script boots
the Hosting emulator to prove it actually takes effect.

## Getting started

**1. Install the tools.** Bun, Node (the active LTS, which Astro and the
Firebase CLI run on) and Terraform are pinned in [`mise.toml`](mise.toml), so
one command sets up all three:

```sh
mise install
```

**2. Install dependencies.** The Firebase CLI is a devDependency, so there is
nothing else to install. This also wires up a pre-commit hook that runs
`bun run lint`.

```sh
bun install
```

**3. Run it.** Start the Astro dev server and open
[http://localhost:4321](http://localhost:4321):

```sh
bun run dev
```

The dev server sends none of the production headers. To see the built site
with them, run `mise run serve` (a build, then the Hosting emulator on
[http://127.0.0.1:5050](http://127.0.0.1:5050)).

> [!TIP]
> `mise run` lists the shortcuts; `mise run check` runs everything CI runs
> for the site, and `mise run infra:check` does the same for `infra/`.
>
> Changed `firebase.json`, `astro.config.ts` or `src/pages/404.astro`? Run
> `mise run verify` before you push. It builds the site and runs the same
> quality gate CI and the deploy job run.

## What's in it

| | |
| --- | --- |
| **Static output** | Astro builds plain HTML, CSS and small scripts. Nothing is inlined, so the strict CSP holds. |
| **Light and dark themes** | Follows the system setting, with a toggle that remembers your choice. The saved theme is applied before first paint, so there is no flash. |
| **A design system** | Colours, fonts and the logo come from tokens in [`public/brand/`](public/brand/BRAND.md), published under `/brand/` for other sites to reuse. |
| **Verified headers** | [`scripts/verify.sh`](scripts/verify.sh) checks that the security headers, cache policy, clean URLs, `/brand/` CORS and custom 404 work in practice, and that the build inlined nothing. |
| **Keyless deploys** | Every PR gets a preview, every push to `main` goes to production, and GitHub logs in to Google Cloud with Workload Identity Federation. |
| **Infrastructure as code** | The GCP project, Hosting, the custom domain and the repo settings are Terraform in [`infra/`](infra/README.md). |

## Commands

| Command | Does |
| --- | --- |
| `bun run dev` | Astro dev server with live reload on http://localhost:4321 |
| `bun run build` | Builds the site into `dist/` |
| `bun run check` | `astro check`: type-checks `.astro` and `.ts` files |
| `bun run serve` | Hosting emulator serving `dist/` on http://127.0.0.1:5050 |
| `bun run lint` | `biome ci .`, the same check as the pre-commit hook and CI |
| `bun run format` | `biome check --write .` |
| `./scripts/verify.sh` | Boots the emulator on `dist/` and asserts headers, cache policy, clean URLs, CORS, the 404 and no inlining |
| `bun run brand` | Regenerates everything derived from `public/brand/tokens.json` |
| `bun run brand:check` | Fails if the generated brand files have drifted (run in CI) |
| `bun run brand:png` | Re-renders the logo PNGs (macOS + Chrome) |

## How it works

```
src/ + public/ ──► astro build ──► dist/ ──► Firebase Hosting ──► Browser
                                                  │
              headers, cache policy, redirects ◄──┴── firebase.json
```

- `src/pages/index.astro` is the page, built on the layout in
  `src/layouts/Base.astro` with the top bar and footer from
  `src/components/`. Its styles are split by section in `src/styles/` (base,
  topbar, hero, buttons, toast, footer, motion), and Astro bundles them into
  one hashed file under `/_astro/`, cached as immutable.
- Small scripts in `src/scripts/` add the theme toggle, the glitch effect on
  the wordmark and footer (off for reduced motion), the footer year, and the
  Email button, which copies the address and confirms it in a toast.
  `public/theme-init.js` stays unbundled and runs first, so the saved theme is
  applied before first paint.
- The layout links `/brand/tokens.css` directly, so the site uses the same
  tokens it publishes.
- Every page is built to its own `.html` file and served without the
  extension (`/now.html` and `/now/` redirect to `/now`). Anything else gets
  `src/pages/404.astro` as an actual 404.

> [!WARNING]
> The `headers` list in `firebase.json` is **last-match-wins**. Reordering it
> can silently drop a rule, which is why `verify.sh` tests the served
> responses rather than the config.

## Design tokens

`public/brand/tokens.json` is the single source for the site's colours, fonts
and logo. Edit it, then run `bun run brand` to fill in hex values, check
contrast and regenerate the rest. If the foreground colour or the mark
changed, also run `bun run brand:png`.

`tokens.css`, `tailwind.css`, `brand.json`, the logo SVGs and the colour table
in `BRAND.md` are generated and committed. Don't edit them by hand; CI runs
`bun run brand:check` to catch drift.

> [!IMPORTANT]
> Everything under `/brand/` is served publicly for other sites to use, so its
> URLs are a contract. Don't rename or remove files there without a version
> bump (`brand-vX.Y.Z`, see [`BRAND.md`](public/brand/BRAND.md)).

<details>
<summary><strong>Regenerate the social card</strong></summary>

`public/assets/social/og.png` (the 1200×630 Open Graph image) is rendered from
[`tools/og/og.html`](tools/og/og.html) using the site's tokens and fonts (light
theme). Regenerate it whenever those change:

```sh
python3 -m http.server 8765 --bind 127.0.0.1 &   # serve the repo root
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless \
  --hide-scrollbars --window-size=1200,630 --force-device-scale-factor=1 \
  --virtual-time-budget=4000 --screenshot=public/assets/social/og.png \
  http://127.0.0.1:8765/tools/og/og.html
kill %1
```

</details>

<details>
<summary><strong>Retake the README banner</strong></summary>

The banner at the top of this file is a screenshot of the live page in each
theme, kept in `.github/assets/` so it is not deployed. Retake it after a
visible change to the page:

```sh
bun run build
python3 -m http.server 8766 --bind 127.0.0.1 --directory dist &
for theme in light:1 dark:0; do
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless \
    --hide-scrollbars --window-size=1280,720 --force-device-scale-factor=2 \
    --force-prefers-reduced-motion \
    --blink-settings=preferredColorScheme=${theme#*:} \
    --virtual-time-budget=4000 \
    --screenshot=.github/assets/banner-${theme%:*}.png http://127.0.0.1:8766/
done
kill %1
```

`--force-prefers-reduced-motion` keeps the glitch effect out of the shot.

</details>

## Deploys

Pushes to `main` deploy to production automatically. Workflows log in to
Google Cloud with Workload Identity Federation, so the repository stores no
long-lived credentials.

| Workflow | Runs on | Does |
| --- | --- | --- |
| [`ci.yml`](.github/workflows/ci.yml) | PRs and pushes to `main` | Lint, `brand:check`, `astro check`, build, `verify.sh`, `terraform fmt` and `validate` |
| [`dependency-review.yml`](.github/workflows/dependency-review.yml) | PRs | Blocks dependencies with known vulnerabilities of moderate severity or worse |
| [`preview.yml`](.github/workflows/preview.yml) | PRs | Builds the site and deploys `dist/` to a Hosting preview channel that expires after 7 days |
| [`deploy.yml`](.github/workflows/deploy.yml) | Push to `main`, manual | Runs the same checks as CI, then builds and deploys to production |
| [`gcp-auth-check.yml`](.github/workflows/gcp-auth-check.yml) | Weekly, manual | Catches a broken Google Cloud login before the next deploy does |

The GCP project, Firebase Hosting, the custom domain, the deploy login and the
GitHub repository settings are Terraform in [`infra/`](infra/README.md),
applied by hand. The site content itself ships from `deploy.yml`; CI only runs
`terraform fmt` and `validate`.

<details>
<summary><strong>Project layout</strong></summary>

```
src/             The site: pages/, layouts/, components/, styles/, scripts/
public/          Files served as-is: assets/, brand/, theme-init.js, robots.txt …
public/brand/    Design tokens, logo and brand guide (a public contract)
astro.config.ts  Static build, with all inlining turned off for the CSP
scripts/         brand.js, brand-png.js and verify.sh
tools/           Source pages for the logo PNGs and the social card
infra/           Terraform for GCP, Hosting, the domain and the GitHub repo
.github/         Workflows, PR template, Dependabot and the README banner
firebase.json    Hosting config: headers, cache policy, redirects, emulator port
```

</details>

## Troubleshooting

| Problem | Fix |
| --- | --- |
| The emulator won't start on port 5000 | It isn't meant to: macOS holds 5000 for AirPlay, so the emulator uses 5050. |
| `verify.sh` fails after editing `firebase.json` | Check the order of the `headers` list. It is last-match-wins, so a later, broader rule can override an earlier one. |
| `brand:check` fails in CI | A generated brand file was edited by hand or not regenerated. Run `bun run brand` and commit the result. |
| A PR has no preview link | Fork and Dependabot PRs skip the preview, because GitHub gives them no OIDC token. |
| LinkedIn shows an old social card | LinkedIn and others cache the card for days. Use LinkedIn's Post Inspector to make it fetch the new one. |

## Contributing

This is a personal site, so I'm not looking for new features, but bug reports
and small fixes are welcome as an
[issue](https://github.com/martinzachariassen/mlz-no/issues/new) or a pull
request. `bun run lint` and `./scripts/verify.sh` must pass, commits must be
signed, and `main` requires linear history (PRs are squashed or rebased).
Changes are listed in the [changelog](CHANGELOG.md).

Licensed under [MIT](LICENSE).
