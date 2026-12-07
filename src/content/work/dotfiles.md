---

project: dotfiles
title: dot
titleEm: files
description: "Case study: my Macs as code. One command turns a fresh Mac into my workstation, and another checks, without changing anything, that it still is."
lede: One command turns a freshly erased Mac into my workstation, and another tells me, without changing anything, whether it still is. Packages, config files and macOS settings, in one repo.
role: "Solo: design, development"
year: "2026"
status: In daily use on every Mac I own
license: MIT
sessionPrompt: dot apply
session:

- tool: core
  args: Brewfile
  out: bash 5, dasel, fzf, git, taplo · dot shim installed
  time: 38s
- tool: apps
  args: 10 casks
  out: Raycast, VS Code, Discord, Spotify … installed
  time: 4m 12s
- tool: dev-cli
  args: mise install --locked
  out: "10 runtimes: Java, Go, Node, Python, Terraform …"
  time: 2m 5s
- tool: git
  args: 2 links
  out: "config.local written: name, email, VS Code as editor"
  time: 0.3s
- tool: macos-defaults
  args: 45 keys
  out: Dock and Finder restarted · log out for the keyboard
  time: 1.1s
- tool: zsh
  args: 6 links
  out: ~/.config/op set to 700, so op run works
  time: 0.3s

sessionDone: "Done · dot doctor: sign in to gh, open Raycast once"
cardText: A new Mac used to cost me a day. Now it takes one command, and another tells me whether it still matches.
cardProblem: Every new Mac took a day to set up, and the machines slowly drifted apart.
cardApproach: A folder per tool, config files as links, and a doctor that only reads.
cardOutcome: Every Mac I use matches the repo, and 684 tests keep it that way.
cardSnippet: $ dot apply
cardSnippetNote: erased Mac to my workstation
stats:

- value: "1"
  label: command, from an erased Mac to my setup
- value: "45"
  label: macOS settings, written and checked
- value: "684"
  label: tests, each in a throwaway home directory

---

## Setting up a Mac shouldn’t take a day, or depend on memory.

I use several Macs: my own, one from work and a few more. Every new or erased
one used to cost me a day. Install the apps, find the tools, copy config files
from wherever they last lived, and click through System Settings trying to
remember how I like the Dock and the keyboard. Some of it came from an older
dotfiles repo and the rest I did by hand, so the result was never quite the
same twice. Over time the machines drifted apart: a tool installed on one and
missing on the next, a setting changed on one and forgotten on the other.

The old scripts only ran forward. They could install things, but they couldn’t
tell me what they had done, or whether a machine still matched them a month
later. Some parts grew far past what they were worth, like about 80 lines of
launchd plumbing, with a failure mode of its own, to save one command on the
mornings I used Docker.

The worst failures were the quiet ones. A Mac can install everything and still
not work. `gh` is installed and signed in to nothing. Raycast is in
Applications but has never been opened, so its hotkey does nothing. The
1Password SSH agent is running with no keys in it. Everything looks done, and
the problem turns up hours later as a 401 or a refused push.

So I wanted four things. One command that does the right thing on a fresh Mac
and on one I have used for a year, so erasing a machine is no different from
updating it. A way to ask whether a machine still matches that changes nothing
while it looks. A promise that it never destroys a file of mine. And a repo
that is public and readable, so anyone can borrow from it.

## A folder per tool, and nothing written down that can be worked out.

The repo describes a Mac in three kinds of things: Homebrew packages, config
files, and the macOS settings that are not files at all. They are grouped into
modules, and a module is just a folder: a Brewfile with its packages, a `home/`
folder that mirrors my home directory, and a few small scripts for what a file
can’t do. On a blank Mac, one `curl` line installs Apple’s Command Line Tools,
Homebrew and a current bash, then clones the repo. A short wizard asks which
modules this machine should have. From then on `dot apply` makes the machine
match the repo, and `dot doctor` says, without changing anything, whether it
still does.

| Decision                            | Why                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Modules picked per machine          | Twelve modules, from `git` and `zsh` to `ios` and `macos-defaults`, and each machine enables its own list. My Mac runs the personal profile; the work Mac gets Intune, Office, Teams and Slack and leaves out the iOS toolchain. The folder listing is the only registry, so adding a module is adding a folder. A module owns both a tool and its config, so it is never half there.                                                                                                          |
| Links, not copies                   | Config files are symlinked into my home directory, so editing `~/.config/git/config` edits the repo, and every change is a diff to commit. Only files are linked, never folders, or one module would own all of `~/.config`. A real file in the way is moved to a backup folder that nothing ever deletes.                                                                                                                                                                                     |
| No state file                       | What is installed is worked out by looking. A scan finds every link into the repo, so the answer can’t go stale, and uninstalling is the same scan with nothing enabled. The price is the macOS settings: the old values were never recorded, so that one module can’t be undone, and it says so instead of guessing.                                                                                                                                                                          |
| The dry run is the real run         | `--dry-run` is the same code with every write turned into a line of text, so the preview can’t disagree with what happens. Running it again is safe and quiet: every step compares before it writes, and a second run ends on “this Mac already matches the repo”.                                                                                                                                                                                                                             |
| A doctor that only reads            | `dot doctor` reads the evidence on disk and never asks the tool, because asking can write: `gcloud auth list`, `mise ls` and `colima status` each create folders on a machine that has none. A question it couldn’t ask is a warning, never green. Anything it reports but can’t fix has an off switch, because a line that is yellow forever is a line nobody reads.                                                                                                                          |
| Installed is not set up             | The checks ask what a fresh Mac actually gets wrong: `gh` and `gcloud` have credentials, Claude Code can sign in, the 1Password agent holds a key, the menu bar apps have been opened once, FileVault and the firewall are on, and links open in the browser I chose.                                                                                                                                                                                                                          |
| Packages nothing names              | One check looks the other way: what is on this machine that no Brewfile names? It lists what I installed by hand, so I can add it to a module and the next Mac gets it too. It is information, not a warning, because installing something by hand is not a mistake.                                                                                                                                                                                                                           |
| No secrets in the repo              | There are no private keys on disk. SSH and commit signing go through the 1Password agent, and API keys are `op://` references that `op run` turns into values for one process only. A test fails on any line that isn’t a reference, so a pasted key can’t be committed by accident.                                                                                                                                                                                                           |
| Pinned where it matters, and tested | Language runtimes are locked with checksums in `mise.lock`, so two Macs set up a month apart get the same versions. `dot apply` never upgrades a package; that is `brew upgrade`, when I choose. macOS still ships bash 3.2 from 2007, so bash 5 is installed first. The 684 tests each get a throwaway home directory, with `brew`, `defaults`, `mise` and `git` replaced by stand-ins, and one suite holds the shape: five commands, seven library files, and docs that agree with the code. |

Some things were left out on purpose. There is no template engine: values that
differ per machine go through each tool’s own include file. Docker’s VM doesn’t
start at login, because it holds its memory all day whether I use it or not.
And the doctor wants macOS to install security updates on its own but not whole
new versions, since the only way back from one is erasing the disk.

## Every Mac I use matches, and I can ask whether it still does.

It runs on my own Mac, my work Mac and the others. The first commit was on 12
September 2026, and version 0.2.0 came out on 24 November, 44 pull requests
later. Keeping a machine current is `dot apply --pull`, and `dot doctor` tells
me when the checkout is behind. Erasing a Mac is no longer something I put off:
it is the same command as updating one, and the doctor lists what only I can
do, like signing in.

CI runs the linters and every test on each pull request. Every week it also
checks that each Brewfile still resolves, and runs the installer for real on a
fresh macOS runner. A hosted runner already has the Command Line Tools and
Homebrew, though, so those first two steps stay a test by hand on a clean Mac.

The edges taught me the most. A Mac nobody has touched has no setting at all
for installing macOS versions automatically, and a missing setting means on:
that machine can move to the next major release unasked. Reading “missing” as
“off” would have made the check green on exactly the Mac it exists for, so only
an explicit off counts. Colima, which runs Docker here, writes a line into
`~/.ssh/config` by default, and that file is a link into this repo: the write
would have committed my home path to a public repository. Its template now
turns that off. And signed commits showed up as “No signature” in `git log`,
because git can sign without being able to check: it also needs a file naming
the keys that count. The test now signs with a real key, checks it, and
requires a different key to fail.

Many tools say yes when they mean no. `dasel` stops at a broken TOML line,
keeps what it read and exits 0, so the config goes through a real parser first.
`duti` exits 0 for a file extension it then ignores. `defaults` stores text as
0 when it expects a number, and a Dock with icon size 0 has no icons. Each of
these is now a check with a test behind it.

The repo is built with Claude Code, and it sets Claude Code up as well: the
skills I use to ship and release, and a hook that stops it from force-pushing
or pushing straight to `main`. It is public so anyone can read it, borrow from
it or fork it. A fork needs one change first, the name, email and signing key
in `profiles.toml`, or its commits will carry my name.

It does what I built it for. A new Mac is one command away from being mine, and
the same command keeps the others that way.
