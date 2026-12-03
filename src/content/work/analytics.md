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
stats:

- value: 1.1 KB
  label: tracking script, gzipped
- value: "0"
  label: cookies and consent banners
- value: 3 ms
  label: median time to accept an event, measured in production

---

## Counting visits shouldn’t need a cookie banner.

I had used Google Analytics at work, and never liked that it tracks
everything and sets Google’s cookies to do it. Umami was better, but I
couldn’t add more than one site without paying. So I built my own: one that
stores nothing about the visitor, not even the IP address, and a reason to
learn Go, GCP and Terraform properly.

## Small enough to read, cheap to run.

The whole thing is one Go binary that writes to one SQLite file. The tracking
script is 1.1 KB and stores nothing in the browser.

| Decision           | Why                                                                                                                                                                                                                                                                                                                                          |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| No cookies         | A visitor is a hash of the site, their IP address and user agent, and a random salt. The salt is replaced every UTC day and the old one deleted, so no one can be followed from one day to the next, and the IP address is never stored.                                                                                                     |
| Cloud Run          | It only counts my own sites, so paying for a server that is always on made no sense. Cloud Run scales to zero and bills per request.                                                                                                                                                                                                         |
| Go                 | Scaling to zero only works if starting is cheap. A Go binary is up in milliseconds; a JVM service would add seconds to every cold start.                                                                                                                                                                                                     |
| SQLite, Litestream | Too little data to justify a database server. Litestream streams the file to a GCS bucket every second and restores it on start, and a scheduled job keeps hourly and daily backups apart from the replica.                                                                                                                                  |
| Terraform          | The GCP project, budget alert, Cloud Run, buckets, backup schedule and keyless deploys from GitHub Actions are all code. Nothing was set up in a console.                                                                                                                                                                                    |
| Firebase Hosting   | The React dashboard is static files, so Firebase Hosting serves it from its CDN and caches the tracking script at the edge, and Cloud Run only wakes for the API. It rewrites `/api` to Cloud Run on the same origin, so the session cookie and CSRF protection need no CORS. Self-hosters get the dashboard embedded in the binary instead. |

## It counts this site, and you can run it too.

It has counted every visit to mlz.no since November 2026. Hosting it yourself
is a Docker Compose file and three commands, and `make dev` starts it locally
with two years of synthetic traffic to click through.

SQLite on a serverless platform has one rule: one writer. Capping Cloud Run at
one instance is not a guarantee, though. A deploy, or a burst of requests on a
cold start, can briefly run two, and two Litestream writers left overlapping
files in the replica. I now have a script that finds them and a runbook for
removing them, and I know what “at most one instance” really means.

Cold starts were the price I expected, and the logs show what it is. In the
first month the API answered about 40,000 requests, most of them the uptime
check every five minutes, and 98.8% in under 10 ms. The 319 that hit a cold
start waited 2 seconds at the median, the database restore included.

That uptime check taught me something I hadn’t planned for. I added it to hear
when the service was down, but a request every five minutes also keeps the
instance warm, so it rarely scales to zero at all. With request-based billing
a warm instance costs nothing between requests, so I kept it: it is a big part
of why so few visitors ever wait for a cold start.

The bill held a surprise too. Uploads cost nothing worth counting, but
Litestream lists the bucket before every compaction, about eight times a
minute with its defaults, which comes to around $1.30 a month. Listing less
often brought it well under a dollar.
