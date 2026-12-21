# Sem Travões

A minimalist endless runner ("No Brakes"), in the style of Chrome's offline
dinosaur game, with Deficientezinho in a wheelchair. One plain
HTML/CSS/JavaScript file: no framework, no build step, no dependencies. Open
[index.html](index.html) in a browser to play. See [README.md](README.md) for
the rules of the game.

## Branch before you work

Create the branch before the first edit, not after. When a request will change
files here (code, `TODO.md`, docs), the first action is `git checkout -b <name>`
off `develop`, checking out and pulling `develop` first if `HEAD` isn't already
there.

- `<name>` is a plain `kebab-case-summary` prefixed with the task ID:
  `semtr-2-remove-test-level`.
- Already on a branch other than `develop` or `main`: stay on it.
- Skip branching for read-only work.
- Don't ask permission: this rule *is* the standing authorization.

`develop` and `main` are the two long-lived branches. `develop` is where
everything in progress lands; `main` only moves on a deliberate release. The
`commit` agent ([.claude/agents/commit.md](.claude/agents/commit.md)) picks up
from a feature branch: commit, land on `develop`, delete the branch.

## Releases

`main` does not exist yet: it is created by the first release. A release is a
fast-forward of `main` to `develop` and a push, and only happens when the owner
asks for it ("release", "ship", "publish"). If `main` can't fast-forward, stop
and ask. Hosting is not set up yet (SEMTR-3).

## Hotfixes

An urgent fix to something already published: branch `hotfix-<name>` off `main`
and land it on both `main` and `develop`.

## Task completion workflow

1. Make the change and commit it, with the task ID in the subject.
2. In the same commit, move the task to Done in `TASKS.md` and delete its
   `TODO.md` entry.
3. Then give the summary.

## Task IDs

Every task carries an ID `SEMTR-<n>`, registered in [TASKS.md](TASKS.md), which
holds the next free number. Claim the ID when the task is written down. Never
renumber or reuse one.

## Commit messages

[Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/):
`<type>[optional scope][!]: <description> (SEMTR-<n>)`. The body says what was
wrong or missing, why this approach, what was rejected and how it was verified.

## Versions

No `package.json` and nothing to version. Git history is the record.

## Tests

No automated suite. Open `index.html` and play the change: start, hop, crash,
enter initials. There is no test level (SEMTR-2 removed it, so players cannot fake
a score): to reach a late stage, temporarily raise the starting `dist` and `speed`
in `reset()` and put them back before committing. A change to
jumps, speed or obstacle sizes must leave every obstacle passable at the top
speed (1100) and at the speed where it first appears.

## Comments

Comments record *why* and the numbers behind a decision, not a restatement of
the line below.

## Where decisions live

Commit bodies and code comments. `TODO.md`, `TASKS.md`, `CHANGELOG.md` and
`HISTORY.md` are the exceptions.
