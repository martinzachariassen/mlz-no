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
screenshot: ../../assets/work/analytics.png
screenshotAlt: The dashboard overview for a demo site with synthetic traffic, showing visitors, visits and page views for the last 30 days, a daily visitors chart and the top pages and referrers.
cardText: Most sites don’t need a consent banner just to count visits. So I built analytics that never sets a cookie.
cardProblem: Analytics tools are heavy, track people and force cookie banners.
cardApproach: One Go binary, one SQLite file, a 1.1 KB script, a React dashboard.
cardOutcome: Counts every visit to mlz.no since November 2026. Self-hosts in minutes.
cardImage: ../../assets/work/analytics-card.png
cardImageDark: ../../assets/work/analytics-card-dark.png
cardImageAlt: "The analytics dashboard: visitor totals and a daily visitors chart for a demo site."
cardSnippet: '<script src="…/script.js">'
cardSnippetNote: 1.1 KB, no cookies
stats:

- value: 1.1 KB
  label: tracking script, gzipped
- value: "0"
  label: cookies and consent banners
- value: 3 ms
  label: median time to accept an event, measured in production

---

## Counting visits shouldn’t need a cookie banner.

I have tried most of the popular tools: Google Analytics, Matomo, Plausible,
Umami. The biggest of them is built for advertising, and I don’t like that
done to me: followed from site to site, used for marketing I never agreed
to, with no idea where the data ends up. I didn’t want to do it to the
people who read my sites either. The privacy-friendly ones were better, but
each had a catch. Umami came closest, until I wanted more sites than the
free plan allows, and the ones I could host myself wanted a database server,
some of them two, for what is a modest amount of data.

The question I wanted answered was small: which pages on my own sites do
people read? So before writing any code I set four rules. Store nothing that
identifies a visitor, not even the IP address. Put nothing in their browser,
so there is nothing to ask consent for. Cost close to nothing when nobody is
visiting. And stay small enough that one person can read all of it and trust
it. It was also my reason to learn Go, GCP and Terraform properly, and to use
SQLite for the first time.

## Small enough to read, cheap to run.

The whole thing is one Go binary that writes to one SQLite file. Most
decisions came from asking the same question again and again: what is the
smallest thing that keeps the four rules? Each answer has a price, and I
wrote the price down next to it.

| Decision                        | Why                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| No cookies                      | A visitor is a hash of the site, their IP address and user agent, and a random salt. The salt is replaced every UTC day, the old one is overwritten with zeros, and backups are stripped of it, so nobody, me included, can follow anyone from one day to the next. The price: someone who comes back tomorrow counts as a new visitor. I weighed a monthly salt to fix that, but it would tie a month of someone’s visits together, so daily stayed. |
| Only what every request carries | The script sends no screen size, fonts or language. The server keeps the path but not the query string, the referrer’s host but not its path, the country but not the city, and a browser name from a fixed list. Query strings carry tokens and email addresses, and a city starts to point at a person.                                                                                                                                             |
| Cloud Run                       | I expected a few visitors a day, so paying for a server that is always on made no sense. Cloud Run scales to zero and bills per request. The question that shaped much of the rest was whether zero instances could still mean zero lost events.                                                                                                                                                                                                      |
| Go, standard library            | Scaling to zero only works if starting is cheap. A Go binary is up in milliseconds; a JVM service would add seconds to every cold start. Routing and CSRF protection come from `net/http` and SQLite from a pure Go driver, so there is no framework to keep up with and no C compiler in the build.                                                                                                                                                  |
| SQLite, Litestream              | Too little data to justify a database server, though I asked myself more than once whether one would be safer. A file kept only on the instance was never an option: when the instance stops, the data goes with it. So Litestream streams the file to a GCS bucket every second and restores it on start, and hourly and daily backups are checked and kept apart from it, the daily one in another project and region.                              |
| Raw events, no rollups          | Every number is computed from the stored events when you look, so any filter works on any number and a new goal covers past traffic too. The price is slower queries as the data grows; rollup tables are the answer if that day comes.                                                                                                                                                                                                               |
| Silent answers to bots          | The event endpoint is public, so anyone can post to it. Cheap checks run before expensive ones: limits per address, a cap on database size, a bot filter, then the site’s own domain. A bot gets the same `202` whether its event was stored or not, so it can’t tune itself to get through.                                                                                                                                                          |
| Sign-in for the accounts I list | When I asked myself whether anyone could sign up and track their own sites on my domain, the answer had to be no. Sign-in is GitHub only, for an allowlist, bound to the account id rather than a username that can change hands. No passwords are stored, because there are none.                                                                                                                                                                    |
| Terraform                       | The GCP project, budget alert, Cloud Run, buckets, backup schedule and keyless deploys from GitHub Actions are all code. Nothing was set up in a console.                                                                                                                                                                                                                                                                                             |
| Firebase Hosting                | The React dashboard is static files, so Firebase Hosting serves it from its CDN and caches the tracking script at the edge, and Cloud Run only wakes for the API. It rewrites `/api` to Cloud Run on the same origin, so the session cookie and CSRF protection need no CORS. Self-hosters get the dashboard embedded in the binary instead.                                                                                                          |

Not every idea made it in, and some came back out. A tracking pixel for
READMEs and email was built and removed: behind image proxies it could tell
me almost nothing. Share links went the same way once I couldn’t say who
they were for. Others are waiting for a reason: funnels, which the daily salt
would limit to a single day anyway, email reports, sign-in without GitHub,
and room for more than one team. Each is written
down with why it waits, so the next decision starts where the last one
ended.

## It counts this site, and you can run it too.

It has counted every visit to mlz.no since November 2026. Hosting it yourself
is a Docker Compose file and three commands, and `make dev` starts it locally
with two years of synthetic traffic to click through. The public
[demo](https://demo.analytics.mlz.no) only ever reads. It runs from a frozen
file that is seeded again with every release, a year back and a year ahead,
with every query capped at the current time, so it always looks current and
nothing can write to it.

I wanted two things that kept pulling against each other: spend as little
as possible, and never lose an event. Cloud Run made the conflict concrete.
An instance has CPU only while a request is open, so an event the server had
already answered could wait on the instance until the next request, up to
five minutes, and be lost if the instance stopped. Keeping the CPU on would
have fixed it and billed every idle minute. Instead the server asks
Litestream to sync and waits up to two seconds before it answers. Events
that arrive together share one upload, and the browser never waits for the
reply. Killing the server right after 20 events left none of them in the
replica before the change, and all 20 after.

SQLite on a serverless platform has one rule: one writer. Capping Cloud Run at
one instance is not a guarantee, though. A deploy, or a burst of requests on a
cold start, can briefly run two, and two Litestream writers left overlapping
files in the replica. I now have a script that finds them and a runbook for
removing them, and I know what “at most one instance” really means.

Cold starts were the price I expected, and the logs show what it is. In the
first month the API answered about 40,000 requests, 98.8% of them in under
10 ms, and the 319 that hit a cold start waited 2 seconds at the median, the
database restore included. Most of those requests were an uptime check I
added to hear when the service was down. A request every five minutes also
keeps the instance warm, and with request-based billing a warm instance costs
nothing between requests, so the check stayed: it is a big part of why so few
visitors ever wait.

The bill held a surprise too. My first suspect was the sync every second,
which sounded excessive. It wasn’t: uploads cost almost nothing. Most of the
bill came from Litestream listing the bucket before every compaction, about
eight times a minute with its defaults, around $1.30 a month. Listing less
often brought it well under a dollar.

The edges taught me the most. In time zones where daylight saving starts at
midnight, such as Santiago, that day has no 00:00, and my date loop never got
past it: one ordinary request, which the demo takes without sign-in, could
loop until memory ran out. It now steps through calendar dates, checked
against all 598 time zones in Go’s database from 2000 to 2040. On pages with a
strict `Referrer-Policy`, Firefox and Safari sent the tracker’s beacons with
`Origin: null`, which the server rightly refuses, so those visits were never
counted. Sending with `fetch` instead fixed it and made the script smaller.
And for a browser it didn’t know, the user agent parser handed back the whole
string, which broke my own promise to store no raw user agents until a
migration cleaned it out.

[Version 1.0.0](https://github.com/martinzachariassen/analytics-mlz-no/releases/tag/v1.0.0)
is out, a little over a month and more than a hundred pull
requests after the first commit, built on the side between other projects.
It does what I built it for: I can see what people read on my sites, nobody
is followed for me to know it, and it costs next to nothing to run.
It isn’t finished, and I don’t expect it to be. The list of what waits is
where the next version starts.
