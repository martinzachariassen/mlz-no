---

project: mlz-no
title: mlz
titleEm: .no
description: "Case study: this site. Seven setups in six months before it settled as static Astro on Firebase Hosting, with a CSP that allows no inline code and a script that proves the headers work."
lede: The site you’re on. It went through seven setups in six months before I ended up with plain static files, a strict security policy and a script that checks it all actually works.
role: "Solo: design, development, infrastructure"
year: "2026"
status: Live, you’re reading it
live: true
license: MIT
demo: banner
cardText: My own homepage was where I tried everything first. It took seven setups to learn how little it needed.
cardStat: "7"
cardStatLabel: setups since June, from Node to Astro
cardProblem: Every server I put in front of the site mostly existed to add headers, and got them wrong.
cardApproach: Static Astro on Firebase Hosting, no inline code, headers proven by a script.
cardOutcome: Live at mlz.no as plain files on a CDN, and hosting has cost $0 so far.
cardVisual: lockup
stats:

- value: "7"
  label: setups since June, from Node to Astro
- value: "0"
  label: inline styles or scripts, checked on every build
- value: "$0"
  label: hosting bill so far, inside the free quota

---

## A homepage that kept needing a server.

mlz.no started as a single page with my name on it, and it has been the place
I try things first. Between June and December it ran on Node, then Bun with
Hono, then Vite and React, then Cloudflare Workers, then Firebase Hosting, then
plain HTML with no build step, and now Astro.

### Mostly the same lesson

Each move taught me something, and most of the lessons were the same one. On
Workers, the server was about a hundred lines that existed only to put headers
on files, and it still sent no caching headers, no ETag and no compression. It
also had a rate limiter keyed on `X-Forwarded-For`, a header anyone can fake.
I learned that lesson again three months later on ip.mlz.no.

### One page became several

In December the site grew from one page into a small site: case studies,
a project list, a /now page. That meant the same content in several places, and
it all had to work without JavaScript. Writing it by hand in HTML stopped being
fun.

## Static files, strict rules, and a script that checks them.

I looked at ten developer sites I liked before designing anything, and tried
three directions (editorial, bento and terminal) before picking one. The
decisions underneath mattered more than the look, though.

### The three decisions that shaped it

| Decision                         | Why                                                                                                                                                                               |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| No inline code at all            | The CSP is `style-src 'self'` and `script-src 'self'`. Astro’s own inlining is switched off, and I skipped view transitions because they inline scripts.                          |
| A script that proves the headers | `verify.sh` boots the Hosting emulator on the build and checks headers, cache rules, clean URLs, the 404 page and that no inline code slipped in. CI runs it before every deploy. |
| Everything as Terraform          | The project, the site, the domain, keyless deploys and the GitHub settings. It was all set up by hand first, then imported: 24 imports, nothing destroyed, then a clean plan.     |

<details>
<summary>Show the other 4 decisions</summary>

| Decision                                | Why                                                                                                                                                                                 |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Astro, output static                    | Content repeats across pages and has to work without JavaScript. Next.js inlines a bootstrap script that breaks my CSP. Astro builds plain HTML files and nothing else.             |
| Firebase Hosting, inside the free quota | Hosting serves static files from a CDN with my headers. The project is on the pay-as-you-go plan, but plain files stay inside Hosting’s free quota, so the bill has been $0 so far. |
| The brand as a public contract          | Colours, fonts and logos come from one `tokens.json` under `/brand/`, and the build fails on text contrast under 4.5:1. My other sites use the same files from here.                |
| My own analytics                        | Visits are counted by analytics.mlz.no instead of Umami. No cookies, so no banner, and the only third-party host the CSP allows is my own.                                          |

</details>

## Smaller every time.

Firebase’s emulator taught me two things the docs don’t make obvious: header
rules are last-match-wins, and Hosting caches for an hour unless you say
otherwise. Some things only show up in production, so I wrote down where
production and the emulator disagree.

### My favourite bug

Plenty has come and gone along the way. A terminal easter egg on the 404 page,
a “Building since 2017” badge, a glitching logo that typed itself out: all
removed. My favourite bug came with the rebrand. Sections faded in when 8% of
them was on screen, which sounds harmless until a section is taller than 12.5
screens. Then 8% never fits, and the section stays invisible forever.

### Version 2.0.0

The rebrand itself was built on its own branch, one pull request at a time, and
went live as version 2.0.0 on 8 December. It’s also the first version where
writing a new case study is just adding a Markdown file. This is that file.
