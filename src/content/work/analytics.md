---

project: analytics
title: analytics
titleEm: .mlz.no
description: "Case study: web analytics that never sets a cookie. One Go binary, one SQLite file and a 1.1 KB script."
lede: Web analytics that never sets a cookie, so a site can count its visitors without a consent banner. One binary, one file, a 1.1 KB script.
role: "Solo: design, backend, frontend"
year: "2026"
status: Live, used here
live: true
license: MIT
stats:

- value: 1.1 KB
  label: tracking script, gzipped
- value: "0"
  label: cookies and consent banners
- value: "1"
  label: binary and one SQLite file to run

---

## Counting visits shouldn’t need a cookie banner.

Most analytics tools are built for marketing teams: heavy scripts, cross-site
tracking, and a consent banner that every visitor has to click away. For a
personal site or a small product, all I want to know is how many people came,
from where, and what they read.

[Placeholder: which existing tools I tried, and why none of them fit.]

## Small enough to read, easy to run.

The whole thing is one Go binary that writes to one SQLite file. The tracking
script is 1.1 KB and stores nothing in the browser.

| Decision        | Why                                                                                                                                                                                                                                      |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| No cookies      | A visitor is a hash of the site, their IP address and user agent, and a random salt. The salt is replaced every UTC day and the old one deleted, so no one can be followed from one day to the next, and the IP address is never stored. |
| SQLite          | No database server to run. Back up by copying one file, or continuously with Litestream.                                                                                                                                                 |
| 1.1 KB script   | Doesn’t slow the page down, and anyone can read what it does.                                                                                                                                                                            |
| React dashboard | Embedded in the same binary. Nothing else to deploy.                                                                                                                                                                                     |

## It counts this site, and you can run it too.

It has counted every visit to mlz.no since November 2026. Hosting it yourself
is a Docker Compose file and three commands, and `make dev` starts it locally
with two years of synthetic traffic to click through.

[Placeholder: what I learned building it.]
