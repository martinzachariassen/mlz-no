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
stats:

- value: "17"
  label: tools, covering every operation in the API
- value: 15 / 15
  label: API operations under contract tests
- value: "3"
  label: packages in a production install, down from 94

---

## DNS changes shouldn’t mean clicking through a control panel.

Every subdomain on mlz.no needed records at Domeneshop: analytics, the tracker
on t, the demo, ip, status. The rest of those services is code, most of it
Terraform. The DNS records were the one step I still did by hand: log in to the
control panel, copy a value from one tab into a form in another, and hope I
hadn’t dropped a dot. A wrong record takes a site or a mailbox offline, and DNS
caching means you find out an hour later.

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

Version 1.0.0 came out on 7 September 2026. Three months and more than 80 pull
requests later it is at 2.0.10, and it is how I change DNS on my own domains.
npm counts about 1,600 downloads a month, some of them mirrors and bots, and it
is listed on the MCP Registry and Glama.

The spec is not the API, and that taught me the most. 2.0.0 passed every
contract test and still broke for anyone with email: the live API returns an MX
record’s priority as the string `"10"`, the spec says a number, and the
server’s own output check rejected it. I found it smoke-testing against my own
domains, not in CI. The live suite then found two more: updating a forward
answers `204` with no body instead of the forward, and a forward whose host has
a hyphen can be created and listed, but every lookup by host returns `404`.
`e2etest` works and `e2e-test` doesn’t. The spec even spells the credit-note
type `credit_node`. Each quirk is now written down in the repo and added to the
contract tests as an overlay on the spec. A fake built from the spec only
proves you agree with the spec.

Getting it into people’s hands took more work than the server. The Homebrew
formula follows npm: every release opens a pull request in my tap, signed
through the GitHub API so it passes the tap’s signed-commits rule, and it
merges itself once Homebrew’s checks pass. At first the release pull request
itself, opened with the workflow’s own token, didn’t start CI, so every release
meant closing and reopening it and pushing the tag by hand. A GitHub App now
does both, and a release is one merge. OpenSSF Scorecard went from 5.7 to 7.7.
Code review and branch protection need a second person, so a project with one
maintainer stops short of ten, and that is a fair thing for it to say.

The server was built with Claude Code, which suits a tool for AI assistants.
What waits is small: following Domeneshop when the API changes, which the
weekly check will tell me. It does what I built it for. I ask for a DNS change,
read what it is about to do, say yes, and never open the control panel.
