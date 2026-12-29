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
  out: "11 tools: Java, Go, Node, Python, Terraform …"
  time: 2m 5s
- tool: git
  args: 2 links
  out: "identity: Martin Zachariassen <noreply>"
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
cardText: One command turns an erased Mac into mine. Another checks, without touching anything, that nothing has drifted.
cardStat: "774"
cardStatLabel: tests, each in a throwaway home directory
cardProblem: Every new Mac took a day to set up, and the machines slowly drifted apart.
cardApproach: A folder per tool, config files as links, and a doctor that only reads.
cardOutcome: Every Mac I use matches the repo, and 774 tests keep it that way.
stats:

- value: "1"
  label: command, from an erased Mac to my setup
- value: "45"
  label: macOS settings, written and checked
- value: "774"
  label: tests, each in a throwaway home directory

---

## Every new Mac cost me a day.

I use several Macs: my own, one from work and a few more. Every new or erased
one used to cost me a day of installing apps, copying config files from
wherever they last lived, and clicking through System Settings trying to
remember how I like the Dock. The result was never quite the same twice, and
over time the machines drifted apart.

### The quiet failures were the worst

A Mac can install everything and still not work. `gh` is installed and signed
in to nothing. Raycast has never been opened, so its hotkey does nothing. The
1Password SSH agent runs with no keys in it. Everything looks done, and the
problem shows up hours later as a 401 or a refused push.

### What I wanted

1. One command that does the right thing on a fresh Mac and on one I’ve used
   for a year.
2. A way to check whether a machine still matches, without changing anything
   while it looks.
3. A promise that it never deletes a file of mine.
4. A public repo that’s easy to read, so anyone can borrow from it.

## A folder per tool, and no state file.

The repo describes a Mac as Homebrew packages, config files, and the macOS
settings that aren’t files at all. They’re grouped into modules, and a module
is just a folder. On a blank Mac one `curl` line installs what’s needed, clones
the repo and asks which modules this machine should have. After that,
`dot apply` makes the machine match the repo, and `dot doctor` tells me whether
it still does.

### The three decisions that shaped it

| Decision                    | Why                                                                                                                                                                                        |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| No state file               | What’s installed is worked out by looking, so the answer can’t go stale. The exception is macOS settings: the old values were never recorded, so that module can’t be undone, and says so. |
| The dry run is the real run | `--dry-run` is the same code with every write turned into a line of text, so the preview can’t disagree with what happens. A second run ends with “this Mac already matches the repo”.     |
| A doctor that only reads    | It reads what’s on disk and never asks the tool, because asking can write: `gcloud auth list` and `mise ls` create folders on a fresh Mac. A question it couldn’t ask is never green.      |

<details>
<summary>Show the other 6 decisions</summary>

| Decision                   | Why                                                                                                                                                                                             |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Modules picked per machine | Twelve modules, from `git` and `zsh` to `ios`. My Mac gets the iOS toolchain, the work Mac gets Intune, Office, Teams and Slack instead. Adding a module is adding a folder.                    |
| Config files as symlinks   | Editing `~/.config/git/config` edits the repo, so every change is a diff. Only files are linked, never folders. A real file in the way goes to a backup folder nothing ever deletes.            |
| Installed is not set up    | It checks what fresh Macs actually get wrong: `gh` and `gcloud` signed in, the 1Password agent holding a key, menu bar apps opened once, FileVault and the firewall on.                         |
| Packages nothing names     | It also lists what’s installed that no Brewfile mentions, so I can add it to a module and the next Mac gets it too. Just information: installing something by hand isn’t a mistake.             |
| No secrets in the repo     | No private keys on disk. SSH and commit signing go through 1Password, and API keys are `op://` references resolved for one process. A test fails on any line that isn’t a reference.            |
| Pinned and tested          | Runtimes are locked with checksums, so two Macs set up a month apart match. `dot apply` never upgrades anything. 774 tests, each in a throwaway home directory with fake `brew` and `defaults`. |

</details>

### Left out on purpose

No template engine: values that differ per machine use each tool’s own include
file. Docker’s VM doesn’t start at login, because it holds its memory all day
whether I use it or not. And macOS installs security updates on its own, but
never whole new versions, because the only way back from one is erasing the
disk.

## On every Mac I use.

The first commit was on 12 September 2026, and 0.3.1 came out on 6 December.
Erasing a Mac is no longer something I put off: it’s the same command as
updating one, and the doctor lists what only I can do, like signing in. CI runs
every test on each pull request, and once a week the installer for real on a
fresh macOS runner. That runner already has the Command Line Tools and
Homebrew, so those two steps are still tested by hand.

### Tools that say yes when they mean no

- `dasel` stops at a broken TOML line, keeps what it read and exits 0.
- `defaults` stores text as 0 when it expects a number, and a Dock with icon
  size 0 has no icons.
- A Mac nobody has touched has no setting at all for installing new macOS
  versions, and missing means on. Reading “missing” as “off” would have made
  the check green on exactly the Mac it exists for.

Each of these is now a check with a test behind it.

### A rule I changed my mind about

The repo was never supposed to remove anything. But after a year of npm and
PyPI worms that shipped within hours of a release, I decided an unused package
lying around is something to attack. npm, uv and bun now only install releases
that are at least seven days old, and Claude Code asks before every package
install.

### Seven agents, 73 findings

In December I set seven agents loose to try to break the whole repo. They came
back with 73 findings, and I fixed them one pull request at a time, each
starting with a test that failed on `main`.

The hard part to read was how many of them broke my own promises. `dot remove`
deleted symlinks the repo never made. Two runs in the same second could
overwrite each other’s backup. The doctor that only reads wrote to
`.git/index`, because `git status` does. And this time the tool saying yes when
it meant no was my own: a failed write printed “1 change” and exited 0.

Some of the 774 tests had been guarding the bugs, not the rules: the test had
simply written down what the code did. Writing a rule down had never been the
same as keeping it.

### Built with Claude Code

It also sets Claude Code up: the skills I use to ship and release, and a hook
that stops it from force-pushing or pushing straight to `main`. The repo is
public, so anyone can borrow from it or fork it. The setup wizard asks for your
GitHub username, so a fork commits as you and not as me.
