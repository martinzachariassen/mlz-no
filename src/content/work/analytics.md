---

project: analytics
title: analytics
titleEm: .mlz.no
description: "Case study: web analytics that never sets a cookie. One Go binary, one SQLite file and a 1.1 KB script."
lede: Web analytics that never sets a cookie, so a site can count its visitors without a consent banner. One binary, one file, a 1.1 KB script.
role: "Solo: design, backend, frontend"
year: "2026"
status: Live, used here
live: true
license: MIT
screenshot: ../../assets/work/analytics.png
screenshotCrop: true
screenshotAlt: The dashboard overview for a demo site with synthetic traffic, showing visitors, visits and page views for the last 30 days, a daily visitors chart and the top pages and referrers.
cardText: I wanted to know which pages people read, without a consent banner or a cookie in anyone’s browser.
cardStat: 1.1 KB
cardStatLabel: tracking script, no cookies
cardProblem: Analytics tools are heavy, track people and force cookie banners.
cardFirstTry: A SaaS in Kotlin. I dropped it after five days and 65 commits.
cardApproach: One Go binary, one SQLite file, a 1.1 KB script, a React dashboard.
cardOutcome: Has counted visits to mlz.no since November 2026. Self-hosts in minutes.
cardImage: ../../assets/work/analytics-card.png
cardImageDark: ../../assets/work/analytics-card-dark.png
stats:

- value: 1.1 KB
  label: tracking script, gzipped
- value: "0"
  label: cookies and consent banners
- value: 3 ms
  label: median time to accept an event, measured in production

---

## I only wanted to know which pages people read.

I’ve tried most of the usual tools: Google Analytics, Matomo, Plausible,
Umami. The biggest one is built for advertising, and I don’t like being
followed from site to site myself. The privacy-friendly ones were better, but
each had a catch. Umami’s free plan allowed too few sites, and the ones I could
host myself wanted a database server for not much data at all.

### The version I threw away

In early October I started building it as a proper SaaS in Kotlin and Ktor,
with Postgres, an API and plans for customers. Five days and 65 commits later I
stopped. It was a lot of machinery for a small question, and I wasn’t enjoying
it.

### Four rules for the next one

1. Store nothing that identifies a visitor, not even the IP address.
2. Put nothing in their browser, so there’s nothing to ask consent for.
3. Cost close to nothing when nobody is visiting.
4. Keep it small enough that I can read all of it and trust it.

## One Go binary, one SQLite file.

The first evening, 3 November, gave me a server, the tracking script, GitHub
sign-in, a dashboard and Terraform for GCP, in about three and a half hours.
After that, most decisions came from asking the same thing again: what’s the
smallest thing that keeps the four rules?

### The three decisions that shaped it

| Decision              | Why                                                                                                                                                                                                     |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| No cookies            | A visitor is a hash of site, IP, user agent and a salt that is replaced and zeroed every UTC day, so nobody, me included, can follow anyone across days. Someone who comes back tomorrow counts as new. |
| Cloud Run             | I expected a few visitors a day, so an always-on server made no sense. Cloud Run scales to zero and bills per request. The hard part: zero instances still had to mean zero lost events.                |
| SQLite and Litestream | Too little data for a database server. Litestream streams the file to a bucket every second and restores it on start, with hourly and daily backups kept apart.                                         |

<details>
<summary>Show the other 6 decisions</summary>

| Decision                        | Why                                                                                                                                                                                               |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Only what every request carries | No screen size, fonts or language. Path without query string, referrer host without path, country but not city. Query strings carry tokens and emails, and a city starts to point at a person.    |
| Go, standard library            | Scaling to zero only works if starting is cheap, and a Go binary starts in milliseconds. Routing and CSRF come from `net/http`, SQLite from a pure Go driver. No framework to keep up with.       |
| Raw events, no rollups          | Every number is computed when you look, so any filter works on anything and a new goal covers old traffic too. It gets slower as data grows; rollups can come if that day comes.                  |
| Same answer to every bot        | The event endpoint is public. Cheap checks run first: rate limits, a size cap, a bot filter, then the site’s domain. Stored or not, a bot always gets `202`, so it can’t learn what gets through. |
| Sign-in only for people I list  | Nobody should be able to sign up and track their own sites on my domain. GitHub sign-in, an allowlist, matched on account id, not a username that can change hands. No passwords to leak.         |
| Terraform and Firebase Hosting  | The GCP project, budget alert, buckets, backups and keyless deploys are all code. The dashboard is static files on Firebase Hosting, which also rewrites `/api` to Cloud Run on the same origin.  |

</details>

### What I took out again

The demo was first a fake SaaS with traffic generated in the browser. Four days
later I deleted it, and later rebuilt it as a read-only server on a frozen
database. A tracking pixel for READMEs and email went too, because behind image
proxies it told me almost nothing. Share links went once I couldn’t say who
they were for. Funnels, email reports and sign-in without GitHub are written
down with why they wait.

## Counting visits to this site since November.

mlz.no got the script on 4 November, and Umami was gone the same day. Hosting
it yourself is a Docker Compose file and three commands, and there is a public
[demo](https://demo.analytics.mlz.no) to click around in.

### Never losing an event

On Cloud Run an instance only has CPU while a request is open. An event I had
already answered could sit there for minutes and be lost if the instance
stopped. Keeping the CPU on would have fixed it and billed every idle minute.
Instead the server asks Litestream to sync, and waits up to two seconds before
it answers. Killing the server right after 20 events used to leave none of them
in the backup. Now all 20 are there.

### Two writers, one file

SQLite wants one writer, but a deploy can briefly run two instances, and two
Litestream writers left overlapping files in the backup. The fix was a lease in
Cloud Storage, so instances take turns. Of course the deploy that brought the
lease ran next to the last version without it for five minutes, and I got an
alert email about once an hour for three days before I found the one file to
delete.

### What it costs

In the first month the API answered about 40,000 requests, 98.8% in under
10 ms. The 319 that hit a cold start waited two seconds at the median. The
surprise was the storage bill, around $1.30 a month. It came from Litestream
listing the bucket about eight times a minute, not from the uploads I
suspected. Listing less often fixed it.

### Bugs where I’d never have looked

- In time zones where daylight saving starts at midnight, like Santiago, that
  day has no 00:00. My date loop never got past it, and one request to the
  public demo could run until memory ran out.
- I blocked `Origin: null` on purpose, so sandboxed iframes couldn’t post
  fake events. But Firefox and Safari send exactly that from pages with a
  strict `Referrer-Policy`, so real visits went missing. The script now uses
  `fetch`, and got smaller too.
- For a browser it didn’t know, the user agent parser returned the whole
  string, breaking my own promise to never store one. A migration cleaned it
  up.
- A crash that `net/http` recovered from wrote a client IP to the log.

### Where it is now

[Version 1.0.0](https://github.com/martinzachariassen/analytics-mlz-no/releases/tag/v1.0.0)
came out on 7 December, 34 days and about ninety of my own pull requests after
the first commit, in evenings between other projects. Since then the script
also sends nothing when the browser has Global Privacy Control on, as Brave and
DuckDuckGo do by default.
