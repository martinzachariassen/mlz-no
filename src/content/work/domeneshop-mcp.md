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
cardProblem: DNS was the last step I did by hand, where one wrong character fails silently.
cardApproach: A TypeScript MCP server with one tool per API call, every input checked before it is sent.
cardOutcome: Runs my own DNS, and passed 5,800 npm downloads in its first three months.
cardSnippet: "> Set up email for example.no"
cardSnippetNote: 5 records, each shown before it is added
stats:

- value: "17"
  label: tools, covering every operation in the API
- value: "5,800"
  label: npm downloads in the first three months
- value: "1,766"
  label: downloads in the busiest week

---

## DNS changes shouldn’t mean clicking through a control panel.

Every subdomain on mlz.no needed records at Domeneshop: analytics, the tracker
on t, the demo, ip, status. The rest of those services is code, most of it
Terraform. The DNS records were the one step I still did by hand: log in to the
control panel, copy a value from one tab into a form in another, and hope I
hadn’t dropped a dot. A wrong record takes a site or a mailbox offline, and DNS
caching means you find out an hour later.

Email was the worst of it. Doing mail properly on your own domain is a list of
records nobody remembers the syntax of: SPF, so other servers accept your mail;
DMARC, to say what happens to forgeries and where the reports go; TLS
reporting; autoconfig and autodiscover, so mail apps set themselves up; SRV
records for calendars and contacts; and CAA, so only the certificate
authorities I use can issue for the domain. Each one is a string where one
wrong character fails silently. Now I ask the assistant to set up all of it. It
checks what is already there, explains every record before it adds it, and
waits for my yes. Compared with checking every record by hand, that alone has
been a joy.

Domeneshop has a good API but no MCP server, so the assistant I did the rest of
the work with couldn’t touch the DNS. I wanted to say “point
demo.analytics.mlz.no at Firebase” and have it done, after seeing what was
about to change and saying yes. It was also my reason to learn the Model
Context Protocol properly, and to publish an npm package the way I would want
to find one: tested, signed and easy to install in whatever client you use.

## A thin layer over the API, careful where it counts.

The server is a small TypeScript program that a client like Claude Code starts
in the background and talks to over stdio. Each tool is one call to the
Domeneshop API, so there is little to learn and nothing hidden. The care goes
into the places where an assistant with a DNS token can do damage.

| Decision                                      | Why                                                                                                                                                                                                                                                                                                                                                                                            |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| One tool per API operation                    | Fifteen tools at 1.0, one per endpoint, so the model’s view of the account is the API’s. The price of mirroring the API: `update_dns_record` replaces the whole record, and an omitted TTL resets to an hour. So 1.1 added `patch_dns_record`, which reads the record first, and `upsert_dns_record`, which refuses to guess when a host has several MX or TXT records and lists them instead. |
| Limits in what exists, not in what is allowed | Domeneshop has no scoped tokens: a token can do everything the account can. So the limit is which tools the server registers. Read-only mode, an allowlist and a denylist decide that at startup, and a hidden tool is never shown to the model at all. A misspelt tool name stops the server instead of being silently ignored.                                                               |
| Check input before sending it                 | TTL ranges, IP addresses of the right family, the fields each of the eleven record types needs, URL schemes. A mistake comes back as a sentence the model can act on, not a bare `400`, and nothing has reached the API.                                                                                                                                                                       |
| Say what each tool does                       | Every tool declares whether it reads, adds, overwrites or deletes, so clients know which calls to ask about first. Read tools return typed, structured results.                                                                                                                                                                                                                                |
| Retry only what is safe to repeat             | Reads, updates and deletes are retried on rate limits and gateway errors; creates are not. A create that times out says it may still have been applied, so the model checks before trying again instead of making a duplicate record. A retried delete that gets `404` counts as done.                                                                                                         |
| Test against the spec, then the real API      | Contract tests run every call against a fake API built from Domeneshop’s OpenAPI spec, all 15 operations and their documented errors. A weekly job opens an issue if the published spec changes. A live suite creates and deletes records on a test domain, never in CI.                                                                                                                       |
| stdio only                                    | The server never needs HTTP, OAuth or Express, so moving to the split MCP SDK v2 dropped a production install from 94 packages to 3 and the Claude Desktop bundle from 3.7 MB to 2.2 MB.                                                                                                                                                                                                       |
| Install it however you like                   | `npx`, npm, a Homebrew tap, the official MCP Registry, a one-click bundle for Claude Desktop and install buttons for Cursor and VS Code. One merge publishes a release to all of them.                                                                                                                                                                                                         |
| Releases you can verify                       | You are handing a stranger’s package a token to your DNS. npm provenance, SLSA build provenance for the tarball and the bundle, pinned CI dependencies and job-level token permissions, measured by OpenSSF Scorecard.                                                                                                                                                                         |

## It runs my DNS, and anyone with a Domeneshop account can use it.

Version 1.0.0 came out on 7 September 2026, and for a month hardly anyone
noticed: about fifteen downloads a week. On 21 October I gave it a proper
going-over. It went into the official MCP Registry, got a Homebrew formula, a
one-click bundle for Claude Desktop and a README a newcomer can follow, and
that week it was downloaded 1,141 times. The busiest week so far had 1,766, in
early November, and three months in it has passed 5,800. npm counts every
install, mirrors and CI included, so there are fewer people than downloads, but
it is a nice feeling that something I built for my own DNS gets used by so
many others. Today it is at 2.0.10, more than 80 pull requests after the first
commit.

The biggest lesson was that the documentation is not the API. Version 2.0.0
passed every contract test and still failed for anyone with email set up: the
API returns an MX record’s priority as the text `"10"`, the spec promises a
number, and the server rejected its own answer. The tests couldn’t catch it,
because the fake API they ran against was built from the same spec. Pointing
the server at my own domains did, and a live test suite then found two more: a
forward whose name has a hyphen can be created and listed but not looked up, and
updating a forward answers with no body at all. Each quirk is now written down
and part of the tests, which check the API as it behaves, not only as it is
documented.

Getting it into people’s hands took almost as much work as the server. For
Homebrew I made my first tap, and every release now updates it on its own. The
same merge publishes to npm, the MCP Registry and GitHub, with build provenance
you can verify, which took the OpenSSF Scorecard from 5.7 to 7.7. The last
points need a second reviewer, which a one-person project doesn’t have.

The server was built with Claude Code, which suits a tool for AI assistants.
What waits is small: following Domeneshop when the API changes, which the
weekly check will tell me. It does what I built it for. I ask for a DNS change,
read what it is about to do, say yes, and never open the control panel.
