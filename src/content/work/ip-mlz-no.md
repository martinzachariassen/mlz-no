---

project: ip-mlz-no
title: ip
titleEm: .mlz.no
description: "Case study: a “what is my IP” page with nothing else on it. Static files on Firebase Hosting, about 110 lines of Go on Cloud Run, and my first real go at GCP and Terraform."
lede: Your public IP address in large type, and nothing else. Click to copy it. Static files on Firebase Hosting and about 110 lines of Go on Cloud Run.
role: "Solo: design, development, infrastructure"
year: "2026"
status: Live at ip.mlz.no
live: true
license: MIT
screenshot: ../../assets/work/ip-mlz-no.png
screenshotAlt: The ip.mlz.no page showing the documentation address 203.0.113.42 in large type, with the hint “press C to copy plain · R for CIDR” beneath it and a link to mlz.no at the bottom.
cardText: I got tired of “what is my IP” sites full of ads and maps. So I made one that shows the address, and nothing else.
cardStat: "0"
cardStatLabel: addresses stored, not even in the request log
cardProblem: Finding my own IP meant ads, a cookie banner and a map of where I supposedly live.
cardApproach: Static files on Hosting, one tiny Go service on Cloud Run, and all of it in Terraform.
cardOutcome: Live at ip.mlz.no, A+ on Mozilla Observatory, and it stores no one’s address.
cardVisual: address
stats:

- value: "110"
  label: lines of Go, standard library only
- value: A+
  label: on Mozilla Observatory, 135 points with bonuses
- value: "0"
  label: addresses stored, not even in the request log

---

## I wanted my IP address, not a map of where I live.

Every few weeks I need my public IP address: for a firewall rule, an allow
list, or to check that the VPN is actually on. Every site that tells you looks
the same: ads, a cookie banner, a map guessing which town I’m in, my browser
version, an offer for a VPN, and somewhere in the middle the number I came for.
I got tired of it.

What I wanted was tiny: open a page, see the address, click to copy it. Too
small to be a project, so I made it one anyway. It became my excuse to learn
Firebase, Google Cloud and Terraform on something where a mistake wouldn’t
cost anything.

## A static page, one tiny service, and everything as code.

A static page can’t see who’s asking. Only code that runs per request can. So
the page is plain HTML, CSS and a few ES modules on Firebase Hosting with no
build step, and one path, `/ip`, is rewritten to a small service that reads the
caller’s address and writes it back as plain text. Everything around it, from
the GCP project to the custom domain and the GitHub repo settings, is
Terraform. I had set most of it up by clicking around first, so it was
imported into Terraform as it stood rather than rebuilt.

### The three decisions that shaped it

| Decision                           | Why                                                                                                                                                                              |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| About 110 lines of Go              | Standard library only, so no dependencies to patch. It runs on Cloud Run behind a Hosting rewrite, on the same origin as the page.                                               |
| A cost ceiling, not a rate limiter | One instance at most and a 10 second timeout cap the worst-case bill. A real rate limiter needs shared state or a paid firewall. The downside: a flood slows `/ip` for everyone. |
| Never trust the header             | The raw Cloud Run URL is public, and there `X-Forwarded-For` is whatever the caller sends. The service parses it with `net/netip` and refuses anything that isn’t an address.    |

<details>
<summary>Show the other 3 decisions</summary>

| Decision                              | Why                                                                                                                                                                                |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| One thing, fitted to any screen       | The address fills the screen, and a long IPv6 wraps onto two lines on a phone. Click or press C to copy, R for CIDR. Turn on a VPN and the digits scramble into the new address.   |
| Headers as config, proven by a script | CSP, HSTS and cache rules live in `firebase.json`. `verify.sh` boots its own Hosting emulator and checks them there, and CI, the deploy and my laptop all run the same file.       |
| No keys anywhere                      | GitHub signs in to Google Cloud through Workload Identity Federation. The deploy account can ship but can’t grant itself project roles, and the service runs with no roles at all. |

</details>

## It does one thing, and it taught me the cloud.

The first version went live on 6 September 2026: a Node Cloud Function behind
Hosting, with a rate limiter. In October I renamed the repo, and the keyless
sign-in from GitHub quietly broke. I only found out when the next deploy to
production failed. Now it matches on the repo’s numeric ID, so a rename can’t
do that again, and a weekly job checks the sign-in before I need it.

### The limiter that wasn’t worth having

The best lesson came from a review on the morning of 23 October. On the raw
URL any string went through as `X-Forwarded-For`, was echoed back, and became a
key in the rate limiter. With a few KB per key, the limiter could outgrow the
instance’s 256 MiB. Validating the address fixed that, and then I asked whether
the limiter was worth having at all. It wasn’t. Seven pull requests later,
before lunch, the limiter was gone, the function was rewritten in Go on Cloud
Run, and v2.0.0 was out.

Hosting rewrites, service accounts with no roles, keyless deploys and scaling
to zero all went straight from here into analytics.mlz.no, which is a much
heavier service.

### Then the page got smaller

Version 2.1.0 added hex and binary views, a glitching footer and a curl
command. On 4 December, 2.2.0 took them all out again. It got what the rest of
mlz.no has instead: the brand colours, the same theme switch, and cookie-free
counting with analytics.mlz.no, where a copy is counted but the address never
is. Cloud Run’s request log for the service is excluded too, so the address
isn’t stored anywhere.

### Auditing my own code

On 16 December I audited it the way I would audit someone else’s code, and
filed ten issues before breakfast. The worst was an irony: when the lookup
failed, the page scrambled through random digits forever, so a glance or a
screenshot read as “my IP is 1.4.9.1”. A page whose only job is your address
must never show a wrong one. Now a failure settles on a placeholder that can’t
be mistaken for an address, and stops moving.

### Checks that checked nothing

- If an old emulator still held the port, `verify.sh` ran every check against
  it and passed. Now it refuses a server it didn’t start.
- Lint passed on Go that didn’t compile.
- `/ip/` with a trailing slash got Go’s bare 404 with none of the headers,
  cached by the CDN for ten minutes. The emulator never showed it, because it
  adds the headers itself. The service now sets its own on every response.

A check is only worth what it actually tests. The same pass made the page
readable, not just visible: a heading for screen readers, the hint at full
contrast, a confirmation that wraps at 400 % zoom, and without JavaScript a
line linking to the plain-text `/ip` instead of an invisible button that loads
forever.

I open it, the address is there, and one click copies it. That’s all I wanted.
