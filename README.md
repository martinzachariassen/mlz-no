<p align="center">
  <a href="https://mlz.no">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/assets/banner-dark.png" />
      <img src=".github/assets/banner-light.png" alt="The mlz.no home page: the mlz. logo, the links Work, Now, About and Contact, the Oslo time and a theme toggle in the top bar. Under the question &quot;Who is Martin Zachariassen?&quot; and the line &quot;Backend developer and architect · Oslo&quot;, the heading &quot;I build backend systems and keep them running.&quot; in large serif type, a short intro, and buttons for email, GitHub and LinkedIn, with a portrait on the right. Below, the start of the section Right now." width="100%" />
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://github.com/martinzachariassen/mlz-no/actions/workflows/ci.yml"><img src="https://github.com/martinzachariassen/mlz-no/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/martinzachariassen/mlz-no/releases/latest"><img src="https://img.shields.io/github/v/release/martinzachariassen/mlz-no" alt="Latest release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/martinzachariassen/mlz-no" alt="License: MIT"></a>
</p>

**The source for [mlz.no](https://mlz.no), Martin Zachariassen's personal
homepage.** A small static site: the home page, a project list, case
studies and a monthly /now page, built with [Astro](https://astro.build) into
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
| **Content as files** | Projects, case studies and the monthly /now entries are YAML and Markdown in `src/content/`, checked against a schema, so a missing field fails the build. |
| **Cookie-free analytics** | Page views and clicks go to [analytics.mlz.no](https://analytics.mlz.no), served from `t.mlz.no`. No cookies, no stored IP addresses. |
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

- The pages are in `src/pages/`: the home page (`index.astro`), `/projects`,
  one case study per file in `src/content/work/` (all rendered by
  `work/[slug].astro`), `/now` with an archive page per month
  (`now/[month].astro`), and the 404. Every page renders through
  `src/layouts/Base.astro`, which brings the top bar, the footer, the meta
  tags and the analytics script.
- The content lives in `src/content/` (schemas in `src/content.config.ts`),
  and `src/lib/` reads it for the pages: the order of the projects, the
  newest /now entry, the page list for `sitemap.xml` and `llms.txt`, and the
  JSON-LD.
- Styles are split by part in `src/styles/`, and Astro bundles them into
  hashed files under `/_astro/`, cached as immutable. Images in `src/assets/`
  are resized and converted to AVIF and WebP at build time.
- Small scripts in `src/scripts/` add the theme toggle, the replay
  of the session on the home page, sections fading in on scroll, the Oslo
  clock, and the Email button, which copies the address and confirms it in a
  toast. All motion is off with reduced motion. `public/theme-init.js` stays
  unbundled and runs first, so the saved theme is applied before first paint.
- The layout links `/brand/tokens.css` directly, so the site uses the same
  tokens it publishes.
- Every page is built to its own `.html` file and served without the
  extension (`/now.html` and `/now/` redirect to `/now`). Anything else gets
  `src/pages/404.astro` as an actual 404.

> [!WARNING]
> The `headers` list in `firebase.json` is **last-match-wins**. Reordering it
> can silently drop a rule, which is why `verify.sh` tests the served
> responses rather than the config.

## Content

Everything that changes from month to month is a file in `src/content/`. The
schemas in [`src/content.config.ts`](src/content.config.ts) say which fields
each one needs, and the build fails if one is missing or misspelt.

<details>
<summary><strong>Add a case study</strong></summary>

1. In `src/content/projects.yaml`, give the project `caseStudy: true` and
   `status: in-use`. Its
   place in the file is its place on `/projects` and in Selected work on the
   home page, where the first one leads and needs a session. If `url` is the live site, add the repository as `source`.
2. Add `src/content/work/<id>.md`, named after the project's `id`. Copy the
   frontmatter from an existing case study and fill it in. The body has
   exactly three `##` sections: Problem, Approach and Outcome. Split them
   with `###`, and put the three decisions that mattered most in one table
   and the rest in a second, inside `<details>`.
3. Put a screenshot or card image, if there is one, in `src/assets/work/`
   and point to it from the frontmatter. A screenshot needs alt text; a card
   image is decorative.
4. Run `bun run og` for its social card, then `mise run verify`. The page,
   the sitemap and `llms.txt` pick it up by themselves.

</details>

<details>
<summary><strong>Update /now each month</strong></summary>

1. Add `src/content/now/YYYY-MM.md`, starting from last month's file. The
   newest file is `/now`; the one before it becomes `/now/YYYY-MM` in the
   archive without any other change.
2. Set `updated` to today's date, and update `card`, which is Right now on
   the home page: the project in the spotlight with its `stage`, and three
   lines beside it.
3. The body is one `##` section per row (Building, Work, Reading, …).

</details>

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
<summary><strong>Regenerate the social cards</strong></summary>

Every mlz social card, for this site and for the other mlz repos, is rendered
from [`tools/og/og.html`](tools/og/og.html) using the site's tokens and fonts
(light theme). The text of each card, and the PNGs made from it, are listed in
[`tools/og/cards.json`](tools/og/cards.json). domeneshop-mcp has its own template,
[`tools/og/domeneshop-mcp.html`](tools/og/domeneshop-mcp.html), so its card
matches the banner in its README:

- 1200×630 Open Graph images in `public/assets/social/`: `og.png` for the home
  page, and one card for Work, Now and each case study.
- `.github/assets/social-preview.png` (1280×640), uploaded by hand under the
  repo's Settings → Social preview (GitHub has no API for it).
- The other repos' cards (ip.mlz.no, analytics.mlz.no and the GitHub previews
  of domeneshop-mcp, dotfiles and homebrew-tap) in `tools/og/out/<repo>/`,
  ignored by git: copy each into its repo at the same path.

Regenerate them when the design changes or a case study is added (`bun run og`
fails if a case study has no card, and `verify.sh` if a page points at a card
that doesn't exist):

```sh
bun run og           # headless Chrome; set CHROME if it isn't in /Applications
bun run og ip home   # only these card ids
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
    --hide-scrollbars --window-size=1280,800 --force-device-scale-factor=2 \
    --force-prefers-reduced-motion \
    --blink-settings=preferredColorScheme=${theme#*:} \
    --virtual-time-budget=4000 \
    --screenshot=.github/assets/banner-${theme%:*}.png http://127.0.0.1:8766/
done
kill %1
```

`--force-prefers-reduced-motion` skips the entrance animations, so the shot
shows the finished page.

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
src/pages/       One file per page or page template, plus sitemap, llms.txt, security.txt
src/content/     Projects (YAML), case studies and /now entries (Markdown)
src/lib/         Reads the content for the pages: order, page list, JSON-LD
src/assets/      Images and fonts, optimised at build time
src/             Also layouts/, components/, styles/ and scripts/
public/          Files served as-is: assets/, brand/, theme-init.js, robots.txt …
public/brand/    Design tokens, logo and brand guide (a public contract)
astro.config.ts  Static build, with all inlining turned off for the CSP
scripts/         brand.js, brand-png.js, og.js and verify.sh
tools/           Source pages for the logo PNGs and the social cards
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
signed, and `main` requires linear history (PRs are squash-merged).
Changes are listed in the [changelog](CHANGELOG.md).

Licensed under [MIT](LICENSE).
