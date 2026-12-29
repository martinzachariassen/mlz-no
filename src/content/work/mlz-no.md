---

project: mlz-no
title: mlz
titleEm: .no
description: "Case study: this site. Seven setups in six months, until the server was gone. How deleting it made the site better, and how a section could stay invisible forever."
lede: "The site you’re on. It has been the place I try things first, and it got better when I deleted the server."
role: "Solo: design, development, infrastructure"
year: "2026"
status: Live, you’re reading it
live: true
license: MIT
demo: banner
cardText: "In six months it went from Node to Bun, React, Workers and back to plain files. The best change was deleting the server."
cardStat: "7"
cardStatLabel: "setups from June to December 2026"
cardProblem: "The server was about a hundred lines that added headers to files, and it got them wrong."
cardApproach: "Plain files on Firebase Hosting, and a script that checks what is really sent."
cardOutcome: "No server to run, and every deploy is checked before it goes live."
cardVisual: lockup
stats:

- value: "7"
  label: "setups from June to December 2026"
- value: "0"
  label: "inline styles or scripts, checked before every deploy"
- value: "24"
  label: "cloud resources moved into Terraform, none of them rebuilt"

---

## A homepage that kept needing a server.

mlz.no started as one page with my name on it. In June it ran on Node. Then came
Bun with Hono, React, Cloudflare Workers, Firebase Hosting, plain HTML with no
build step, and in December Astro.

### A hundred lines that made it worse

The Bun server existed to put security headers on files. It still sent no
caching headers and no compression. It also had a rate limiter that trusted
`X-Forwarded-For`, a header anyone can fake. Deleting the server fixed all of
it.

### Why not plain HTML

In December the site grew from one page into several, with case studies, a
project list and a page about what I’m doing now. The same content had to be in
several places. Writing it by hand in HTML stopped being fun.

## Plain files, and a script that doesn’t trust me.

Astro turns the content into plain HTML files. There’s no server and no
framework in the browser, and the pages can be read without JavaScript.

### The three decisions that shaped it

| Decision                               | Why                                                                                                                                                                                                        |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| No code inside the pages               | The browser is told to refuse any style or script written straight into the HTML, which is how many attacks get in. In June the same rule quietly stopped my own background animation, in production only. |
| Test what is sent, not what is written | Reordering the list of headers can silently drop one. So before every deploy a script starts the site and checks the real answers: headers, caching, addresses and the 404 page.                           |
| Everything as Terraform                | The project, the domain, the deploys and the GitHub settings. I had set it up by hand first, so 24 resources were taken over as they were, and nothing was deleted.                                        |

<details>
<summary>Show the other 3 decisions</summary>

| Decision               | Why                                                                                                                                                              |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Astro                  | It gives me components while I write and plain files when I publish. Next.js puts a script in every page, which my own rules would block.                        |
| One file for the brand | Colours, fonts and logos come from one `tokens.json` that anyone can read under `/brand/`. The check fails if text gets too hard to read against its background. |
| My own analytics       | Visits are counted by [analytics.mlz.no](/work/analytics). No cookies, so no banner.                                                                             |

</details>

## What I found on the way.

The rebrand was built on its own branch, and went live as version 2.0.0 on
8 December 2026.

### The section that never appeared

Sections faded in when 8% of them was on the screen. That sounds harmless, until
a section is more than 12.5 screens tall. Then 8% of it never fits, and it stays
invisible forever. I found it in the
last check before the launch.

### When the emulator is wrong

Most things can be tested on my own machine, but not all. For one odd kind of
address the emulator answers 404, while production redirects to a page at
Google. I checked whether that could be used to send people somewhere they
didn’t mean to go. It couldn’t. So the test now asks what I care about: that
nobody can get hold of a file outside the site.

### The link that lost its meaning

My GitHub and LinkedIn links say `rel="me"`, which tells other services that the
profiles are mine. One component wrote `rel` twice, and browsers only keep the
first. Nothing looked wrong. There’s a check for that now too.
