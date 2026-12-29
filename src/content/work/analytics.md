---

project: analytics
title: analytics
titleEm: .mlz.no
description: "Case study: web analytics without cookies, small enough to read. How a visit could vanish after the server had said yes, and how one date range could run forever."
lede: "Shows how many people visit a site and what they read, without cookies and without a profile of anyone. I built it for this site, and you can host it yourself."
role: "Solo: design, backend, frontend"
year: "2026"
status: Live, used here
live: true
license: MIT
screenshot: ../../assets/work/analytics.png
screenshotCrop: true
screenshotAlt: The dashboard overview for a demo site with synthetic traffic, showing visitors, visits and page views for the last 30 days, a daily visitors chart and the top pages and referrers.
cardText: "I wanted to know which pages people read, without putting a cookie in anyone’s browser. My first attempt grew into a whole paid service. I threw it away and started smaller."
cardStat: 1.1 KB
cardStatLabel: "the script a visitor’s browser downloads"
cardProblem: "The usual tools follow people around, or need a database server for very little data."
cardFirstTry: "A paid service in Kotlin. I stopped after five days and 65 commits."
cardApproach: "One Go program, one SQLite file and a very small script."
cardOutcome: "Has counted the visits to mlz.no since 4 November 2026."
cardImage: ../../assets/work/analytics-card.png
cardImageDark: ../../assets/work/analytics-card-dark.png
stats:

- value: "1.1 KB"
  label: "the script a visitor’s browser downloads"
- value: "20/20"
  label: "events still there after the server was killed. Before the fix: none"
- value: "598"
  label: "time zones checked, after a day without a midnight broke the date code"

---

## I only wanted to know which pages people read.

I’ve tried Google Analytics, Matomo, Plausible and Umami. The biggest one is
built for advertising, and I don’t like being followed from site to site
myself. The others were better, but Umami’s free plan allowed too few sites,
and the ones I could host myself wanted a database server for very little data.

### The version I threw away

In early October I started building it as a proper paid service in Kotlin and
Ktor, with Postgres and an API. Five days and 65 commits
later I stopped. It was a lot of machinery for a small question, and I wasn’t
enjoying it.

### Four rules for the next one

1. Never store an IP address in the database, or anything else that says who a
   visitor is.
2. Put nothing in the visitor’s browser, so there’s nothing to ask consent for.
3. Cost close to nothing.
4. Keep it small enough that I can read all of it.

## One Go program, one SQLite file.

The first evening, 3 November, gave me a server, the tracking script, GitHub
sign-in, a dashboard and Terraform for Google Cloud, in about three and a half
hours. The next day mlz.no was using it.

### The main decisions

| Decision              | Why                                                                                                                                                                                                               |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| No cookies            | A visitor is a scrambled code made from the site, the IP address, the browser and a secret that is replaced every day. Someone who comes back tomorrow counts as new. That makes the numbers a little less exact. |
| Cloud Run             | I expected a few visitors a day, so I didn’t want to pay for a server that waits. The hard part was not losing visits when Google takes the processor away.                                                       |
| SQLite and Litestream | Too little data for a database server. Litestream copies the file to a bucket every second and brings it back when the server starts.                                                                             |

<details>
<summary>Show the other 4 decisions</summary>

| Decision                        | Why                                                                                                                                                                                                            |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Only what every request carries | No screen size, fonts or language. The path without its query string, except campaign tags, since the rest can hold tokens and emails. The country but not the city, since a city starts to point at a person. |
| Go, standard library            | A Go program starts in milliseconds, which matters when it only runs on demand. There’s no framework to keep up with.                                                                                          |
| Count when you look             | Every number is worked out from the raw events. So a goal I add today also covers last month. It gets slower as data grows, and I’ll deal with that if it happens.                                             |
| Say yes to bots                 | The address that receives visits is public. A bot gets the same answer whether its visit was stored or not, so it can’t learn what gets through.                                                               |

</details>

### What I took out again

The first demo was a pretend service with traffic made up in the browser. I
deleted it after four days. Today’s [demo](https://demo.analytics.mlz.no) is the
real thing, on a read-only file with a year of made-up traffic behind it and a year
ahead. Queries stop at the current time, so it looks up to date.

A tracking pixel for READMEs and email lasted three weeks. The images are
fetched through proxies, so it told me almost nothing about who had looked.

## Small, until something goes wrong.

[Version 1.0.0](https://github.com/martinzachariassen/analytics-mlz-no/releases/tag/v1.0.0)
came out on 7 December, 34 days after the first commit.

### The server said yes, and the visit was gone

Cloud Run only gives a program processor time while it’s answering a request. A
visit I had already said yes to could wait minutes before it was copied
anywhere safe, and be lost if the server stopped. Paying for a processor that’s
always on would have fixed it. Instead the server now waits up to two seconds
for the copy before it answers. I killed it right after 20 events to test it.
Before, none of them survived. Now all 20 do.

### “At most one” wasn’t

I had told Cloud Run to run one server at most. Two started anyway, two seconds
apart, and both wrote to the same backup. Now they take turns: each has to get
hold of a small lock file in the bucket first, and only one can. Of course the
version that brought the lock ran next to the last one without it for five
minutes. I got an alert email about once an hour for three days before I found
the one file to delete.

### The day without a midnight

In Santiago, summer time starts at midnight, so one day a year has no 00:00. My
code looked for it, never got past that day, and kept going until memory ran
out. Anyone could have done that to the public demo with one ordinary request.
I ran the fix through all 598 time zones Go knows about, from 2000 to 2040. The
only oddity left was 30 December 2011, a date Samoa and Tokelau skipped
altogether.

### The security rule that hid real visits

I blocked requests with `Origin: null`, to stop people from sending fake
visits. Firefox and Safari send exactly that from pages with a strict
`Referrer-Policy`, which is the default in tools like Helmet and Django. Visits to such pages from those two browsers were never counted. Sending them with `fetch` instead fixed it, and made the
script smaller.

### Paying to look

The storage bill was about $1.30 a month, for almost no data. In its first three weeks or so, the backup had written 1,939 times and listed what was in the bucket 262,059 times.
Now it looks far less often.
