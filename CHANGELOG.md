# Changelog

All notable changes to mlz.no are documented here. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project
follows [Semantic Versioning](https://semver.org/).

The brand baseline in `public/brand/` is versioned separately, with
`brand-vX.Y.Z` tags (see [`BRAND.md`](public/brand/BRAND.md)). This
release moves it to `brand-v2.0.0`.

## [2.1.0] - 2026-12-29

A refresh of the whole site: a new home page, shorter case studies, a layout
made for phones, and new text everywhere. The brand and every address are
unchanged.

### Added

- A menu on phones, where there was none (#137).
- "Right now" as its own section on the home page, with what I'm building,
  improving, learning and reading (#139).
- Case studies open with a short version, and link to the previous and next
  one (#140).
- Click events: `case-open`, `case-more`, `case-decisions`, `case-previous`,
  `session-replay`, `now-all` and `notfound-link` (#143).
- One social card design for every mlz project (#125).

### Changed

- The text on the whole site is rewritten, and its facts are checked against
  the repos (#129, #145).
- The home page shows every case study at once, with domeneshop-mcp first
  (#138).
- About and the contact section are shorter (#139).
- Case studies show the main decisions and fold the rest (#140).
- `/projects` is in three groups, and the 404 page links to ways on (#141).
- The dotfiles card and the README banners are new (#142).
- The GitHub settings in Terraform match the repo, with a sharper description
  and topics (#126, #132, #133).
- Dependencies: Astro 7.5.3, Biome 2.6.12, firebase-tools 16.0.1,
  jdx/mise-action and google-github-actions/auth (#127, #128, #130, #131).

### Removed

- The carousel on the home page and the filters on `/projects`, with their
  `carousel-read`, `carousel-select`, `carousel-toggle` and `project-filter`
  events (#138, #141).

### Fixed

- Low contrast in the example sessions, a menu that moved 2px, and author
  names that were cut off (#143).
- Case study numbers and footer columns no longer run into each other on
  small screens (#144, #146).
- `--` in code is drawn as two dashes, and no longer covers the space before
  it (#146).

## [2.0.2] - 2026-12-16

Card fixes and case study updates.

### Added

- The animated mlz. banner on the mlz.no card and in its case study (#123).

### Changed

- The ip.mlz.no case study covers the December audit, and the dotfiles case
  study what the break-it hunt found (#123).
- Dependencies: Biome 2.6.11 (#122).

### Fixed

- The ip.mlz.no demo address no longer runs past its frame, and card
  pictures are only cut off at the bottom, not the side (#123).
- The mlz.no case study no longer says the site is on Firebase's free plan:
  it is on pay-as-you-go, inside Hosting's free quota (#123).

## [2.0.1] - 2026-12-16

A content pass over the whole site.

### Added

- A case study for mlz.no itself under `/work/` (#117).
- Lyng on `/projects` (#117).

### Changed

- About, `/now` and the case studies are rewritten in a plainer first-person
  voice, with facts and figures checked against their sources (#117).
- Dependencies: Astro 7.5.1, Biome 2.6.10, firebase-tools 15.39.0 and
  jdx/mise-action (#115, #118).

### Removed

- The "How I work" list in About, and its `about-principle` click event
  (#117).

## [2.0.0] - 2026-12-08

The rebrand: mlz.no goes from one page to a small site, built with Astro on
a new design. The design spec is in
[`docs/rebrand/`](docs/rebrand/README.md).

### Added

- A home page that answers "Who is Martin Zachariassen?": a hero with a
  portrait and a Now card, Selected work, About with "How I work", and
  Contact.
- Case studies under `/work/`, one Markdown file each, with the same
  structure (Problem, Approach, Outcome, a decisions table and three stats):
  domeneshop-mcp, analytics.mlz.no, dotfiles and ip.mlz.no (#104, #105,
  #106, #107). Where there is no screenshot, the window frame replays an
  assistant session or a terminal run.
- A carousel on the home page that takes the case studies in turn, with a
  stop button and a picker that shows the time left. It pauses on hover and
  off screen, stops on keyboard focus and, on touch screens, on a swipe or
  a tap, and never rotates with reduced motion (#108, #112).
- `/projects`, with every project and filters by category.
- `/now`, written monthly, with an archive page for each earlier month. The
  newest month also fills the Now card on the home page.
- Open Graph cards for every page, rendered from `tools/og/og.html` with
  `bun run og`, and JSON-LD for the person, the site and each case study.
- `sitemap.xml` and `llms.txt`, generated from one page list, and
  `/.well-known/security.txt` (RFC 9116). `verify.sh` fails if a page is
  missing from the list or points at a social card that doesn't exist.
- Click events for the new pages and parts: navigation, footer links, the
  carousel, the project filters and rows, the case study links, the Now
  card and the /now archive (#112).

### Changed

- The site is built with Astro into `dist/`, which Firebase Hosting serves
  with clean URLs. Nothing is inlined, so the CSP is unchanged, and
  `verify.sh` fails if the build inlines a style or script.
- A new design on brand v2 (`brand-v2.0.0`): a warm paper palette with a
  deep violet accent, Instrument Serif, Geist and Geist Mono instead of
  Newsreader and IBM Plex Mono, and the crown mark from mlz-crown-mark as
  the logo. The 404 page and the top bar (Work, Now, Contact, an Oslo clock
  and the theme toggle) are rebuilt on it.
- The footer has a sitemap and a colophon that says how the site is built
  and what the analytics count.
- Works on narrow phones and in landscape: safe-area insets, no stuck hover
  states on touch, and fallbacks for Safari before 16.2 (#112).
- The GitHub repository description and topics (#92).

### Removed

- The glitch effect on the wordmark and the 404 page, and the logo intro
  that typed "mlz" in the top bar: neither is part of the new design.
- From `/brand/`: `logo/mark.svg`, `logo/mark-light.svg`,
  `logo/mark-dark.svg` and the Newsreader and IBM Plex Mono fonts. Pin
  `brand-v1.0.0` to keep using them.

### Dependencies

- Astro, `@astrojs/check` and TypeScript added as dev dependencies.

## [1.3.2] - 2026-11-22

### Changed

- Tooling pinned to latest/LTS in `mise.toml` (bun 1.4.5, Node 26, Terraform
  1.17.2) and mise tasks added that wrap the existing scripts (#90).
- GitHub repo settings tightened: only `main` may deploy to production, merge
  commits are off, "Update branch" is on, projects are off (#90).

### Fixed

- The Terraform provider lock file now has checksums for all platforms, so CI
  on Linux accepts the cached providers (#90).

### Dependencies

- Routine updates of Biome, firebase-tools, `jdx/mise-action`,
  `dependency-review-action` and the Google Terraform providers (#87, #88,
  #89, #90).

## [1.3.1] - 2026-11-10

### Dependencies

- Routine updates of Biome, firebase-tools, `jdx/mise-action` and the
  Google Terraform providers (#83, #84, #85).

## [1.3.0] - 2026-11-04

### Added

- Cookie-free, self-hosted analytics from `t.mlz.no` on the front page and
  the 404 page (#78). Page views and clicks on the GitHub, LinkedIn and
  e-mail buttons are counted; no cookies are set and no IP address is stored.
- More events: the logo click (`brand-home`), the theme chosen
  (`theme-toggle`), whether the e-mail button copied the address or fell back
  to `mailto:` (`contact-email`), and the missing path on the 404 page
  (`not-found`) (#82).

### Changed

- The click events use the namespaced `data-mlz-event` attribute, so they
  cannot collide with other tools (#80).

### Removed

- Umami: the script, the `data-umami-event` attributes and the
  `cloud.umami.is` and `gateway.umami.is` entries in the Content Security
  Policy. The page no longer contacts any third-party analytics host (#79).

## [1.2.3] - 2026-11-04

### Changed

- Restructured the README and retook the banner (#74, #75).
- Refreshed the GitHub repository description and topics (#76).

### Dependencies

- Routine updates of the Bun packages, `jdx/mise-action` and the Terraform
  providers (#71, #72, #73).

## [1.2.2] - 2026-11-01

### Changed

- The topbar logo plays the opening of the GitHub profile banner once on
  load: the M is traced and cut out of the square, a block caret types
  "mlz", then shrinks into the period. With reduced motion the finished
  logo is shown as before (#69).
- The homepage intro drops "that stay boring under load" (#69).
- The bold IBM Plex Mono weight is preloaded, so the logo doesn't start in
  a fallback font (#69).

### Fixed

- The ambient glitch no longer restarts or scrambles the logo intro: it
  splits letters in place and waits for the animation to finish before
  touching them (#69).

## [1.2.1] - 2026-10-29

### Changed

- Springier interactions on the homepage: buttons lift and press on a
  spring, the logo tilts on hover, and the theme toggle and logo shrink a
  little when pressed (#67).
- The hero name rises in one line at a time, out of a slight blur (#67).
- The Email button swaps its envelope for a check while the address is
  copied, and copying again while the toast is up pulses it instead of
  doing nothing. The toast leaves faster than it arrives (#67).

### Fixed

- Pressed states now show on iOS Safari, which only applies `:active` once
  a touch listener is registered (#67).
- The README banner is retaken to match the live page (#66).

## [1.2.0] - 2026-10-27

### Added

- A one-line intro under the hero title saying what the work is. The
  JSON-LD gains `homeLocation` and `knowsAbout` (#63).
- The Email button copies `hi@mlz.no` and confirms it in a toast that is
  also announced to screen readers. `mailto:` stays as the fallback without
  JavaScript or clipboard access (#63).
- 512px and maskable app icons in the web manifest, rendered by
  `bun run brand:png` (#63).

### Changed

- Reworked type scale and spacing on the homepage: the hero is grouped into
  name and label, intro and buttons; the name grows past 112px on large
  screens; button and footer labels are larger (#63).
- On phones the contact buttons are a 2+1 grid of 52px buttons and the
  footer stacks centred (#63).
- Optical alignment: trailing letter-spacing no longer pushes labels off
  centre, and the theme-toggle icon sits on the gutter (#63).
- The glitch effect is limited to the `mlz.` wordmark and the footer, on
  both the home and 404 pages (#63).
- Lint is clean: Biome config moved to the 2.6.3 schema, `tools/` is
  linted, and the reduced-motion `!important` override is documented with a
  suppression (#64).
- `.gitignore` re-includes `public/assets/icons/`, so a global macOS `Icon?`
  pattern can no longer drop files there (#64).
- README restructured with a light/dark site-screenshot banner, a CI/CD
  overview and collapsible reference sections (#59).

### Dependencies

- Routine updates of Biome, firebase-tools, `jdx/mise-action` and the
  Google Terraform providers (#60, #61, #62, #64).

## [1.1.1] - 2026-10-23

### Changed

- The deploy job no longer restores the mise cache, since the production
  deploy shouldn't restore a cache a lower-trust workflow could have
  written (#55).
- README and docs are specific to this site: dropped the framing of this
  repo as a baseline for other projects from the README, `infra/README.md`,
  `CLAUDE.md` and a comment in `firebase.json` (#56).
- Documented the release process in `CLAUDE.md` (#54).
- Recorded in `infra/README.md` why Hosting content stays outside Terraform
  rather than moving the deploy to `terraform apply` (#57).

### Dependencies

- Routine update of `jdx/mise-action` (#52).

## [1.1.0] - 2026-10-23

### Added

- Brand baseline at [mlz.no/brand](https://mlz.no/brand/BRAND.md), generated
  from `tokens.json`: CSS tokens, a Tailwind v4 preset, `brand.json`, logo
  SVGs/PNGs and bundled fonts. It is served cross-origin and checked in CI
  (#50).
- `llms.txt` and documentation of the brand workflow (#50).
- Terraform in `infra/` for the GCP project, Hosting site, custom domain,
  Workload Identity Federation, deploy service account and GitHub repo
  settings (#51).
- Shared `scripts/verify.sh`, PR preview deploys, a Terraform check and a
  weekly GCP auth check in CI (#51).
- Pull request template and `CLAUDE.md` project guidelines (#41).
- The site follows the system theme and updates live when the OS theme
  changes, until a theme is chosen manually. The new theme is revealed as a
  circle from the toggle where View Transitions are supported (#48).

### Changed

- Display font is now Newsreader, and the woff2 is preloaded to avoid a
  fallback-font flash on the hero name (#41, #48).
- Theme toggle is rebuilt as a bare icon with a soft hover background; its
  `aria-label` names the action (e.g. "Switch to dark theme") (#44).
- Dark theme secondary and muted text are lowered to match the hierarchy of
  the light theme, still above WCAG AA (#48).
- The SVG favicon now matches the brand mark (an M knocked out of a rounded
  square) (#48).
- The Open Graph image is regenerated from `tools/og/og.html` with the
  site's own fonts and tokens, and can be re-rendered when the design
  changes (#49).
- The local Hosting emulator runs on port 5050, since macOS AirPlay Receiver
  occupies 5000 (#48).
- Biome now lints and formats `public/**/*.js`, not just `public/*.js` (#48).
- CI jobs install only the tools they use (#51).

### Fixed

- Hover styles apply only on hover-capable devices, so buttons no longer stay
  lifted after a tap on touch screens. Buttons also get a pressed state
  (#48).
- Glitch text is read as an intact string by screen readers instead of being
  spelled out letter by letter (#48).
- `/brand/` and `/brand/logo/` redirect to `BRAND.md` instead of returning
  404 (#50).
- The deploy service account description is kept in Terraform (#51).

### Removed

- The terminal easter egg on the 404 page, with its CSS and JS (#41).
- The "Building since 2017" badge from the topbar (#44).

### Dependencies

- Routine updates of `@biomejs/biome`, `firebase-tools` and
  `jdx/mise-action` (#40, #43, #45, #46, #47).

## [1.0.0] - 2026-09-03

Initial public release: a static site (plain HTML/CSS/JS, no build step)
served via Firebase Hosting, with dark/light theming, a terminal easter egg
on the 404 page, and security headers and cache policy declared in
`firebase.json`.

[2.1.0]: https://github.com/martinzachariassen/mlz-no/compare/v2.0.2...v2.1.0
[2.0.2]: https://github.com/martinzachariassen/mlz-no/compare/v2.0.1...v2.0.2
[2.0.1]: https://github.com/martinzachariassen/mlz-no/compare/v2.0.0...v2.0.1
[2.0.0]: https://github.com/martinzachariassen/mlz-no/compare/v1.3.2...v2.0.0
[1.3.2]: https://github.com/martinzachariassen/mlz-no/compare/v1.3.1...v1.3.2
[1.3.1]: https://github.com/martinzachariassen/mlz-no/compare/v1.3.0...v1.3.1
[1.3.0]: https://github.com/martinzachariassen/mlz-no/compare/v1.2.3...v1.3.0
[1.2.3]: https://github.com/martinzachariassen/mlz-no/compare/v1.2.2...v1.2.3
[1.2.2]: https://github.com/martinzachariassen/mlz-no/compare/v1.2.1...v1.2.2
[1.2.1]: https://github.com/martinzachariassen/mlz-no/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/martinzachariassen/mlz-no/compare/v1.1.1...v1.2.0
[1.1.1]: https://github.com/martinzachariassen/mlz-no/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/martinzachariassen/mlz-no/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/martinzachariassen/mlz-no/releases/tag/v1.0.0
