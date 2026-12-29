---

project: dotfiles
title: dot
titleEm: files
description: "Case study: one command sets up a new Mac, another checks that nothing has changed. Then I let seven AI agents try to break it."
lede: "One command sets up a new Mac with my apps, my config files and my settings. Another checks later that nothing has changed."
role: "Solo: design, development"
year: "2026"
status: "In daily use"
license: MIT
sessionPrompt: dot apply
session:

- tool: core
  args: Brewfile
  out: bash 5, dasel, fzf, git, taplo · dot shim installed
  time: 38s
- tool: apps
  args: 8 apps, 1 font
  out: Raycast, VS Code, Claude, Spotify … installed
  time: 4m 12s
- tool: dev-cli
  args: mise install --locked
  out: "11 tools: Java, Go, Node, Python, Terraform …"
  time: 2m 5s
- tool: git
  args: 1 link
  out: "identity: Martin Zachariassen <noreply>"
  time: 0.3s
- tool: macos-defaults
  args: 52 keys
  out: Dock and Finder restarted · log out for the keyboard
  time: 1.1s
- tool: zsh
  args: 7 links
  out: ~/.config/op set to 700, so op run works
  time: 0.3s

sessionDone: "Done · dot doctor: sign in to gh"
cardText: "One command sets up a new Mac the way I like it. I wanted it to be hard to break, so I let AI agents try."
cardStat: "1,841"
cardStatLabel: "places where a lost connection could stop the installer halfway, until I fixed it"
cardProblem: "A new Mac took a day to set up, and no two ended up the same."
cardApproach: "A folder per tool, one command that applies them, and one that only looks."
cardOutcome: "The same command brings a new Mac, or one I’ve used for a year, in line with the repo."
stats:

- value: "1"
  label: "command to install it all. Signing in is still up to me"
- value: "1,841"
  label: "places where a lost connection could stop the installer halfway, until I fixed it"
- value: "1,107"
  label: "tests by the end of 2026, each in a throwaway home directory"

---

## Every new Mac cost me a day.

I’d install apps, copy config files from wherever they last lived, and click
through System Settings trying to remember how I like the Dock. It was never
quite the same twice, and over time my Macs drifted apart.

The quiet failures were the worst. `gh` is installed and signed in to nothing.
Raycast has never been opened, so its shortcut does nothing. Everything looks
done, and hours later a push is refused.

### What I wanted

1. One command that does the right thing on a new Mac and on one I’ve used for
   a year.
2. A way to check a Mac without changing anything while it looks.
3. A promise that it never deletes a file of mine.

## A folder per tool, and no memory of its own.

Each tool is a folder with its packages, config files and settings. `dot apply`
makes the Mac match the folders I’ve picked for it, and `dot doctor` tells me
whether it still does.

### The main decisions

| Decision                    | Why                                                                                                                                                                             |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| No state file               | It finds out what’s installed by looking, so the answer can’t be out of date.                                                                                                   |
| The dry run is the real run | `--dry-run` runs the same code, with every change turned into a line of text. So the preview follows the same steps as the real run.                                            |
| A doctor that only reads    | It reads files and avoids asking the tools, because asking can write: `gcloud auth list` creates folders on a new Mac. If it can’t find out, it says so, and never shows green. |

<details>
<summary>Show the other 4 decisions</summary>

| Decision                          | Why                                                                                                                                                                                                             |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Installed is not set up           | It checks what new Macs get wrong: `gh` and `gcloud` signed in, a key in the 1Password agent, FileVault and the firewall on.                                                                                    |
| New packages wait a week          | Several npm and PyPI worms were caught within hours or days. So npm, pip, uv and bun only install versions that are at least seven days old.                                                                    |
| One Kubernetes cluster per window | The usual tool switches cluster in every open terminal at once, but the other windows show the old name until their next command. Mine switches only the window I’m in, and the prompt turns red in production. |
| No secrets in the repo            | Keys stay in 1Password, and the config only refers to them. A test fails if the file for keys holds anything but references.                                                                                    |

</details>

## Then I tried to break it.

It runs on every Mac I use, so I went looking for the ways it can fail.

### Cutting the installer at every byte

A new Mac starts with one line that downloads a script and runs it. Bash runs
such a script while it’s still arriving. So what happens if the connection
drops? I had the script cut off at every single byte to find out. At 1,841 of
those places it had already started asking for the admin password or installing
Homebrew, and at 206 of them it stopped halfway and reported success.

Now everything sits in one function that’s called on the very last line. A
script that is cut short does nothing.

### Seven agents against my promises

In December I set seven AI agents loose on the repo, each in its own sandbox and
told to break it. They found that several of my own promises were broken. The command that only removes its own links removed others
too. A write that failed printed “1 change” and reported success. And the doctor
that only reads did write, because `git status` updates a file inside `.git`.

It took 14 pull requests to fix. Some of my tests had been protecting the bugs:
they described what the code did, not what I had promised.

### grep that lied

I had made `grep` run ripgrep, which is faster. But the two read `-rn`
differently. With ripgrep, `grep -rn TODO .` shows every match with the word
replaced by the letter n, and says all is well. `grep` is grep again.

### How it’s tested now

Every pull request runs all the tests, and once a week the
installer runs for real on a clean Mac in the cloud. That Mac already has the
Command Line Tools and Homebrew, so those two steps can only be tested for real by hand, on a new Mac.

The repo is public. The setup asks for your GitHub username, so a copy commits
as you and not as me.
