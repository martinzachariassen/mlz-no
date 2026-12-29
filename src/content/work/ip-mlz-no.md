---

project: ip-mlz-no
title: ip
titleEm: .mlz.no
description: "Case study: a page that shows your public IP address. How the protection became the weak spot, and why the page once showed the wrong address."
lede: "Shows your public IP address in large type. One click copies it. I used it to learn Google Cloud and Terraform."
role: "Solo: design, development, infrastructure"
year: "2026"
status: Live at ip.mlz.no
live: true
license: MIT
screenshot: ../../assets/work/ip-mlz-no.png
screenshotAlt: The ip.mlz.no page showing the documentation address 203.0.113.42 in large type, with the hint “press C to copy plain · R for CIDR” beneath it and a link to mlz.no at the bottom.
cardText: "I was tired of digging through ads and maps to find my own IP address. Too small to be a project, so I made it one anyway."
cardStat: "0"
cardStatLabel: "ads, cookies and maps on the page"
cardProblem: "Finding my own IP address meant ads, a cookie banner and a map of where I might live."
cardApproach: "A plain page, and one tiny Go service that answers with your address."
cardOutcome: "Live at ip.mlz.no, with an A+ from Mozilla Observatory."
cardVisual: address
stats:

- value: "0"
  label: "dependencies in the Go service"
- value: "A+"
  label: "from Mozilla Observatory, 135 points"
- value: "39"
  label: "cloud and GitHub resources moved into Terraform, none of them rebuilt"

---

## I wanted my IP address, not a map of where I live.

Every few weeks I need my public IP address: for a firewall rule, an allow
list, or to check that the VPN is on. The sites that tell you have ads, a cookie
banner, a map guessing which town I’m in and an offer for a VPN. Somewhere in
the middle is the number I came for.

I wanted to open a page, see the address and click to copy it. Too small to be a
project, so I made it one anyway. A mistake wouldn’t cost anything, so it was a
good place to learn Google Cloud and Terraform.

## A plain page and one tiny service.

A static page can’t see who’s asking. So the page is plain HTML, CSS and
JavaScript, and one path, `/ip`, goes to a small Go service that reads the
address and writes it back.

### The main decisions

| Decision                           | Why                                                                                                                                                                                                          |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A cost ceiling, not a rate limiter | One instance at most, and ten seconds per request. That caps the worst bill I can get. The downside is that a flood makes `/ip` slow for everyone.                                                           |
| Never trust the header             | The service also has a public address of its own. Anyone who calls it there can write what they like in `X-Forwarded-For`, the header that says who is asking. Anything that isn’t an IP address is refused. |
| No keys anywhere                   | GitHub signs in to Google Cloud without a stored password. The account that deploys can’t give itself more access, and the service runs with no access at all.                                               |

<details>
<summary>Show the other 2 decisions</summary>

| Decision                  | Why                                                                                                          |
| ------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Go, standard library only | About 120 lines and no dependencies, so there’s very little to patch.                                        |
| Adopt, don’t rebuild      | I had set most of it up by clicking around. Terraform took over 39 resources, and didn’t have to delete any. |

</details>

## A small page can still get it wrong.

Version 1.0.0 went live on 6 September 2026.

### It showed the wrong address

The digits scramble into place when your address arrives. When the lookup
failed, they scrambled too, and never stopped. In a screenshot, or at a glance, it said “my IP is
1.4.9.1”. A page with one job was giving a wrong answer. Now it settles on
`–.–.–.–` and stops moving.

### The protection was the weak spot

Version 1.0.0 had a rate limiter that remembered each caller by address. But
on the service’s own public address, the caller chose what that address was.
Anyone could send a long text instead, and the limiter would store it. Enough
of that would have filled the memory of the server it was there to protect.

Checking the address fixed it. Then I asked whether I needed the limiter at all,
and I didn’t. On the morning of 23 October I merged seven pull requests. The
limiter was gone, Node had become Go, and version 2.0.0 was out before lunch.

### The rename

In October I renamed the repo. Google Cloud knew it by name, and five
deploys in a row failed. Now it goes by the repo’s number, which never changes, and a job
tests the sign-in every week.

### Only in production

`/ip/`, with a slash at the end, gave a bare error page without any of the
security headers, and the CDN kept it for ten minutes. I couldn’t see it on my
own machine, because the emulator added the headers by itself. The page is no longer kept, but
Firebase Hosting still leaves most of the headers off.

The tests had a hole too. If an old server was still running, they tested that
one and passed. Now they refuse a server they didn’t start.

### Then I took things out

Version 2.1.0 could show the address in hex and binary. 2.2.0, 38 days later,
couldn’t.
