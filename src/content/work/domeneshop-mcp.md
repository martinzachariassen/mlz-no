---

project: domeneshop-mcp
title: domeneshop
titleEm: "-mcp"
description: "Case study: an MCP server that lets Claude and other AI assistants manage domains and DNS at Domeneshop. 17 tools, checked against the API before anything changes."
lede: Ask your AI assistant to change DNS at Domeneshop instead of clicking through a control panel. Every API operation as a tool, every input checked before it is sent.
role: "Solo: design, development, releases"
year: "2026"
status: Published, runs my own DNS
license: MIT
sessionPrompt: Set up email for example.no
session:

- tool: list_dns_records
  args: example.no
  out: 6 records · MX in place, no SPF, DMARC or TLS reporting
  time: 0.3s
- tool: create_dns_record
  args: TXT @
  out: "v=spf1 include:_spf.domeneshop.no -all"
  time: 0.4s
- tool: create_dns_record
  args: TXT _dmarc
  out: "v=DMARC1; p=quarantine; rua=mailto:dmarc@example.no"
  time: 0.4s
- tool: create_dns_record
  args: TXT _smtp._tls
  out: "v=TLSRPTv1; rua=mailto:dmarc@example.no"
  time: 0.4s
- tool: create_dns_record
  args: CNAME autoconfig
  out: autoconfig.domeneshop.no
  time: 0.5s
- tool: create_dns_record
  args: SRV _caldavs._tcp
  out: 0 0 443 caldav.domeneshop.no
  time: 0.4s

sessionDone: example.no is ready for mail · 5 records added
cardText: DNS changes used to mean a control panel and a careful eye. Now I ask my assistant, read what it is about to change, and say yes.
cardStat: "5,800"
cardStatLabel: npm downloads in the first three months
cardProblem: DNS was the last step I did by hand, where one wrong character fails silently.
cardApproach: A TypeScript MCP server with one tool per API call, every input checked before it is sent.
cardOutcome: Runs my own DNS, and passed 5,800 npm downloads in its first three months.
stats:

- value: "17"
  label: "tools: all 15 API operations, plus patch and upsert for DNS"
- value: "5,800"
  label: npm downloads in the first three months
- value: "1,766"
  label: downloads in the busiest week

---

## DNS was the last thing I still did by hand.

Every subdomain on mlz.no needs records at Domeneshop. Everything else about
those services is code, most of it Terraform. DNS was the one step left by
hand: log in to the control panel, copy a value from one tab into a form in
another, and hope I hadn’t dropped a dot. A wrong record takes a site or a
mailbox offline, and with DNS caching you find out an hour later.

### Email was the worst

Doing mail properly on your own domain means a list of records nobody remembers
the syntax for: SPF so other servers accept your mail, DMARC for what happens
to forgeries, TLS reporting, autoconfig, SRV records for calendars and
contacts. Each one is a string where one wrong character fails silently. Now I
ask my assistant to set it all up. It checks what’s already there, explains
each record before adding it, and waits for my yes. After years of checking
every record by hand, that part alone has been a joy.

### Why I built it

Domeneshop has a good API but no MCP server, so the assistant I did everything
else with couldn’t touch DNS. I also wanted to properly understand the Model
Context Protocol, and to publish an npm package the way I’d like to find one:
tested, signed and easy to install in whatever client you use.

## A thin layer over the API, careful where it counts.

The server is a small TypeScript program that a client like Claude Code starts
in the background and talks to over stdio. Each tool is one call to the
Domeneshop API, so there’s little to learn and nothing hidden. The care goes
into the places where an assistant holding a DNS token can do damage.

### The three decisions that shaped it

| Decision                          | Why                                                                                                                                                                                   |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| One tool per API operation        | Fifteen tools at 1.0, so the model sees the account the way the API does. But `update_dns_record` replaces the whole record, so 1.1 added `patch` and `upsert`, which read first.     |
| Limit what the model can see      | Domeneshop has no scoped tokens. So the limit is which tools get registered: read-only mode, an allowlist and a denylist. A hidden tool is never shown to the model at all.           |
| Retry only what is safe to repeat | Reads, updates and deletes are retried on rate limits; creates never. A create that times out says it may have gone through, so the model checks first instead of making a duplicate. |

<details>
<summary>Show the other 5 decisions</summary>

| Decision                            | Why                                                                                                                                                                                       |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Check input before sending it       | TTL ranges, IP families, the fields each of eleven record types needs. A mistake comes back as a sentence the model can act on, not a bare `400`, and nothing has reached the API.        |
| Test against the spec, then reality | Contract tests run every call against a fake API built from Domeneshop’s OpenAPI spec. A live suite creates and deletes real records on a test domain, and a weekly job watches the spec. |
| stdio only                          | No HTTP, OAuth or Express needed. Moving to the split MCP SDK v2 took a production install from 94 packages to 3, and the Claude Desktop bundle from 3.7 MB to 2.2 MB.                    |
| Install it however you like         | `npx`, npm, a Homebrew tap, the official MCP Registry, a one-click Claude Desktop bundle and install buttons for Cursor and VS Code. One merge publishes to all of them.                  |
| Releases you can verify             | You’re handing a stranger’s package a token to your DNS. So: npm provenance, SLSA build provenance, pinned CI dependencies and minimal token permissions, measured by OpenSSF Scorecard.  |

</details>

## 6,000 downloads for something I built for my own DNS.

Version 1.0.0 came out on 7 September 2026. Launch week brought 663 downloads,
and then it went quiet: about fifteen a week for a month. On 21 October I gave
it a proper going-over, with the official MCP Registry, a Homebrew formula, a
one-click bundle for Claude Desktop and a README a newcomer can actually
follow. That week it was downloaded 1,178 times. The busiest week, in early
November, had 1,766, and three months in it had passed 5,800 (the current count
is on [npm](https://www.npmjs.com/package/domeneshop-mcp)). npm counts every
install, mirrors and CI included, so there are fewer people than downloads.
Still, it’s a nice feeling that something I made for my own DNS gets used by
others.

### The documentation is not the API

Version 2.0.0 passed every contract test and still broke for anyone with email
set up. The API returns an MX record’s priority as the text `"10"`, the spec
promises a number, and the server rejected its own answer. The tests couldn’t
catch it, because the fake API was built from the same spec. I found it by
accident, pointing the server at my own domains while testing something else.

A live test suite then found more:

- A forward with a hyphen in its name can be created but not looked up.
- Updating a forward answers with no body at all.
- CAA records store their tag as a number, so creating one failed until 2.0.12.

Every quirk is written down and tested now, against how the API behaves, not
just how it’s documented.

### Eight agents, seven bugs

In December I tried something new: I set eight agents loose on the repo, each
told to break one part of it. A separate agent re-ran everything they reported,
to weed out false alarms. They found seven real issues, all fixed the same day.
The best one: deleting a forward with the host `..` sent a request to the wrong
path and reported success.

### Getting it to people

That took almost as much work as the server. I made my first Homebrew tap, and
every release now updates it on its own. The same merge publishes to npm, the
MCP Registry and GitHub with build provenance you can verify, which took the
OpenSSF Scorecard from 5.7 to 8.4. The last points need a second reviewer, and
a one-person project doesn’t have one.

It was built with Claude Code, which feels right for a tool made for AI
assistants. It’s at 2.0.12 now, about a hundred pull requests in. What’s left
is keeping up when Domeneshop changes the API, and the weekly check will tell
me when that happens.
