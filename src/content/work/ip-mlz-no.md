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
cardProblem: Finding my own IP meant ads, a cookie banner and a map of where I supposedly live.
cardApproach: Static files on Hosting, one tiny Go service on Cloud Run, and all of it in Terraform.
cardOutcome: Live at ip.mlz.no, A+ on Mozilla Observatory, and it stores no one’s address.
cardImage: ../../assets/work/ip-mlz-no-card.png
cardImageDark: ../../assets/work/ip-mlz-no-card-dark.png
cardImageAlt: ip.mlz.no showing the address 203.0.113.42 in large type.
cardSnippet: $ curl ip.mlz.no/ip
cardSnippetNote: the bare address, never cached
stats:

- value: "110"
  label: lines of Go, standard library only
- value: A+
  label: on Mozilla Observatory, 135 of 100
- value: "0"
  label: addresses stored, not even in the request log

---

## I wanted my IP address, not a map of where I live.

Every few weeks I need my public IP address: for a firewall rule, an allow
list, or to check whether the VPN is really on. Every site that tells you
looks the same. Ads, a cookie banner, a map guessing which town I’m in, my
browser version, an offer for a VPN, and somewhere in the middle of it all the
number I came for. I got tired of it.

What I wanted was tiny: open a page, see the address, click to copy it. That
is too small to be a project, so I made it one. It became my excuse to learn
Firebase, Google Cloud and Terraform on something where a mistake would cost
nothing. You should always push yourself a little.

## A static page, one tiny service, and everything as code.

A static page can’t see who is asking; only code that runs per request can.
So the page is plain HTML, CSS and a few ES modules on Firebase Hosting, with
no build step, and one path, `/ip`, is rewritten to a small service that reads
the caller’s address and writes it back as plain text. Everything around it,
from the GCP project to the custom domain and the GitHub repo settings, is
Terraform.

| Decision                              | Why                                                                                                                                                                                                                                                                                          |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| One thing, fitted to any screen       | The address is sized to fill the screen, and a long IPv6 address wraps onto two lines on a phone. Click or press C to copy it, R for a CIDR. Turn on a VPN and the digits scramble into the new address. It follows the system’s light or dark theme, and everything honours reduced motion. |
| One small service, not a framework    | About 110 lines of Go with only the standard library, so there are no dependencies to patch. It runs on Cloud Run behind a Hosting rewrite, on the same origin as the page.                                                                                                                  |
| A cost ceiling, not a rate limiter    | One instance at most and a 10 second timeout bound the worst-case bill. A rate limiter needs shared state or a paid firewall, which would cost more than the abuse it stops. The price is that a flood slows `/ip` for everyone, not only for whoever sends it.                              |
| Trust the address, not the header     | The raw Cloud Run URL is public, and there `X-Forwarded-For` is whatever the caller sends. The service parses it with `net/netip` and refuses anything that isn’t an address, so a spoofed value can only mislead the person who sent it.                                                    |
| Headers as config, proven by a script | CSP, HSTS and the cache rules live in `firebase.json`. `verify.sh` boots the Hosting emulator and runs 22 checks against them and the service, and CI, the deploy job and my laptop all run that same file.                                                                                  |
| No keys anywhere                      | GitHub signs in to Google Cloud through Workload Identity Federation, matched on the repo’s numeric ID, so renaming the repo broke nothing. The deploy account can ship but can’t change IAM, so Terraform is applied by hand, and the service runs as an account with no roles at all.      |

## It does one thing, and it taught me the cloud.

The first version went live on 6 September 2026: a Node Cloud Function behind
Hosting, with a rate limiter. A review in October found the best lesson in the
whole project. On the raw URL any string went through as `X-Forwarded-For`,
was echoed back and became a key in the rate limiter, and with a few KB per
key the limiter could outgrow the instance’s 256 MiB. Validating the address
fixed it, and then I asked whether the limiter was worth having at all. On
23 October came seven pull requests before lunch: the function became Go on
Cloud Run, the limiter became a cost ceiling, and v2.0.0 shipped.

Cloud Run was a playground here. Hosting rewrites, service accounts with no
roles, keyless deploys and scaling to zero all went straight into
analytics.mlz.no, which is a heavier service.

Then the page got smaller. Version 2.1.0 added hex and binary views, a
glitching footer and a curl command, and on 4 December 2.2.0 took all of them
out again. It got what the rest of mlz.no has instead: the brand colours, the
same theme switch, and cookie-free counting with analytics.mlz.no, where a
copy is counted but the address never is. Cloud Run’s request log for the
service is excluded too, so no address has been stored since that day.

It does what I built it for. I open it, the address is there, and one click
copies it.
