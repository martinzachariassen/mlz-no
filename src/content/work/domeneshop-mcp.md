---

project: domeneshop-mcp
title: domeneshop
titleEm: "-mcp"
description: "Case study: change your DNS at Domeneshop by asking an AI assistant. What it took to make that safe, and the bug that 499 tests couldn’t see."
lede: "Ask an AI assistant such as Claude to look up or change your domains at Domeneshop, the Norwegian registrar. It’s an MCP server, a small program that gives the assistant tools it can use."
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
cardText: "Setting up email on a domain means a handful of records with syntax nobody remembers. Now I ask for it, and read each change before I say yes."
cardStat: "7,123"
cardStatLabel: "npm downloads by 28 December 2026"
cardProblem: "One wrong character in a DNS record can take email down, and I was typing them in by hand."
cardApproach: "One tool for each thing the API can do, with every value checked before it’s sent."
cardOutcome: "It runs my own DNS, and anyone can install it from npm, Homebrew or Claude Desktop."
stats:

- value: "7,123"
  label: "npm downloads by 28 December 2026"
- value: "94 → 3"
  label: "packages in an install, after dropping code it never used"
- value: "17"
  label: "tools: one for each of the API’s 15 operations, plus two safer ways to edit DNS"

---

## DNS was the last thing I still did by hand.

Every subdomain on mlz.no needs records at Domeneshop. The rest of those
services is code, most of it Terraform. DNS was still a browser tab: log in,
copy a value from one place into a form in another, and hope I hadn’t dropped
a dot. A wrong record can take a site or a mailbox offline, and because DNS is
cached you might not notice for an hour.

Email is the worst of it. Doing it properly on your own domain takes SPF, DMARC, TLS
reporting, autoconfig and SRV records, among others, and each is a string with
its own syntax. Now I ask my assistant to set it all up. It looks at what’s there,
explains each record, and I say yes or no.

## An assistant with the keys to your DNS.

Making the calls was the easy part. Most of the work went into what happens
when the assistant gets something wrong, or the network does.

### A typo reported as a success

`update_dns_record` replaces a whole record. If the assistant wrote `TTL`
instead of `ttl`, the server ignored the word it didn’t know, set the TTL back
to the default and reported success. Now every tool that writes refuses
arguments it doesn’t recognise, and names them, so the assistant can correct
itself before anything has changed.

### The main decisions

| Decision                          | Why                                                                                                                                                                                                                 |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| One tool per API operation        | The assistant sees the account the way the API does. But an update replaces the whole record, so I added `patch` and `upsert`, which read first. If several records match, `upsert` changes nothing and lists them. |
| Limit what the model can see      | A Domeneshop token can do everything, so the limit has to be in the server. In read-only mode 9 of the 17 tools are taken away before the assistant connects, so it can’t call them.                                |
| Retry only what is safe to repeat | If a create times out, it may still have gone through. So it isn’t sent again: the error says so, and the model checks first. If the answer to a delete is lost and the next try finds nothing, it counts as done.  |

<details>
<summary>Show the other 3 decisions</summary>

| Decision                      | Why                                                                                                                                                                                   |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Check input before sending it | There are eleven record types, and five of them need extra fields of their own. A mistake comes back as a sentence the model can act on, and nothing has been changed.                |
| From 94 packages to 3         | The first MCP library brought a web server and sign-in code that a local program never uses. Moving to the new, split version also took the Claude Desktop bundle from 3.7 to 2.2 MB. |
| Releases you can verify       | You’re giving a stranger’s package a token to your DNS. Each release now carries signed proof of which commit and which build it came from.                                           |

</details>

## 499 tests passed, and it was still broken.

Version 2.0.0 had tests for all 15 API operations, and all of them passed. It
failed on any domain with email set up. The API returns an MX record’s priority
as the text `"10"`, the documentation promises a number, and my server rejected
the answer. The tests ran against a fake API I had built from the same
documentation, so they were wrong in the same way.

I found it by accident, pointing the server at my own domains while testing
something else. The fix was out 2 hours and 12 minutes after the release.

### Asking the real API

I already had tests that create and delete real records on a test
domain, but I hadn’t run them before the release. Now I did. They found more
that the documentation doesn’t mention: a forward with a hyphen in its name can
be created but not looked up, and updating any other forward answers with
nothing at all.

CAA records, which say who may issue certificates for a domain, were the
strangest. The API refused the tag `issue`, and my own check refused a number.
I compared what the API answered with what public DNS said about the same
record, and there it was: Domeneshop stores `issue` as `0`.

### Who uses it

By 28 December 2026 domeneshop-mcp had been downloaded 7,123
times from npm. That counts every install, by robots too, and it jumps on days
with a release, so there are far fewer people than downloads. The number today
is [on npm](https://www.npmjs.com/package/domeneshop-mcp).

You can install it from npm or Homebrew, or as an extension in Claude Desktop.
It was built with Claude Code.
