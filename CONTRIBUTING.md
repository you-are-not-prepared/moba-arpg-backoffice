# Contributing

How we use issues, branches and pull requests in this repo. For setting up and running the backoffice, see the [README](README.md).

The game ([you-are-not-prepared/moba-arpg-game](https://github.com/you-are-not-prepared/moba-arpg-game)) and backend ([you-are-not-prepared/moba-arpg-backend](https://github.com/you-are-not-prepared/moba-arpg-backend)) repos follow the same rules.

---

## Branches

| Branch | What it is | How changes get in |
|---|---|---|
| `main` | Stable. Every merge is a release. | PR from `dev` (or a `hotfix/*` branch) |
| `dev` | Where finished work comes together. | PR from a work branch |
| work branches | One task each, short-lived (days, not weeks). | You push to them directly |

Never commit directly to `main` or `dev`.

## Issues and the project board

All issues in the project's repos are tracked on the org project board **[moba-arpg](https://github.com/orgs/you-are-not-prepared/projects/1)**. Each issue has one status:

| Status | Meaning | Who moves it there |
|---|---|---|
| **Backlog** | Logged, but nobody has agreed to do it yet. | Automatic when the issue is added |
| **Ready** | Agreed on and clear enough to start. Nobody is on it yet. | A maintainer |
| **In progress** | Someone is working on it, including while its PR into `dev` is open. | You, when you assign yourself and start the branch |
| **Ready for QA** | Merged into `dev`, waiting to be tested. | Whoever merges the PR |
| **Done** | Tested and released to `main`. | Automatic when the issue closes |
| **Cancelled** | Closed without being done: a duplicate, not planned or invalid. | A maintainer, closing it as "not planned" |

Use the **`blocked`** label (not a status) when an issue is waiting on something else. Say in a comment what it's waiting on, and remove the label once it can continue.

Issues don't close by themselves when a PR is merged into `dev`, because GitHub only closes them from PRs into `main`. They close at release instead (see [Releases](#releases)). If an issue fails QA, move it back to **In progress** and fix it on a new branch.

Every issue gets its own post in the Discord forum, and its PRs post updates there.

## Naming work branches

`type/<issue>-short-name`: lowercase, words separated by dashes, with the issue number right after the prefix.

| Prefix | For | Example |
|---|---|---|
| `feature/` | New pages and features | `feature/5-matches-page` |
| `fix/` | Bug fixes | `fix/12-chart-labels-overlap` |
| `chore/` | Upgrades, cleanup, tooling | `chore/9-upgrade-vite` |
| `hotfix/` | Urgent fix to `main` (maintainers only) | `hotfix/20-login-loop` |

## Workflow

1. Pick an issue in **Ready**, assign yourself, and move it to **In progress**. Start your branch from an up-to-date `dev`.
2. Commit as often as you like and push your branch. **Start every commit message with the issue number:** `#5 Add the matches page`. Every task needs an issue, so if there isn't one yet, create it first.
3. Before opening a PR, merge the latest `dev` into your branch, and check that `npm run build` passes (it type-checks too).
4. Open a PR into `dev`. **Start its title with the issue number too** (`#5 Add the matches page`): the squash commit on `dev` takes its message from the title. In the description, say what changed and how you tested it, with a screenshot for visible changes. Don't write `Closes #5`: it does nothing in a PR into `dev`.
5. An AI agent (Claude, through the **Claude review** workflow) reviews it first and leaves inline comments and a summary. It checks correctness and the rules in [REVIEW.md](REVIEW.md), and it never approves. It reviews once, when the PR is opened or marked ready, so push your fixes and comment `@claude review` if you want another pass (this only works once the workflow is on `main`, because GitHub runs comment-triggered workflows from there). Its comments are advice: fix the real problems and reply to the rest.
6. A maintainer reviews it. Once it's approved, it is **squash merged**: the whole branch becomes one commit on `dev`. The branch is then deleted, and the issue moves to **Ready for QA**.

### Releases

When `dev` is ready, a maintainer opens a PR from `dev` into `main` and merges it with a **merge commit**.

In the release PR's description, list each issue in **Ready for QA** that passed testing as `Closes #5`. Merging the release closes those issues, and the board moves them to **Done**. Issues that failed go back to **In progress** and wait for the next release.

### Hotfixes

Branch `hotfix/*` from `main`, open a PR into `main`, then merge `main` back into `dev` right away so the fix isn't lost.

## Changes that need the backend

The backoffice only shows what the backend's `/admin/...` endpoints return. When a page needs new data:

- Add the endpoint in moba-arpg-backend first, with its own issue and PR. That PR is merged first.
- Use the same branch name in both repos, and link the two PRs to each other.
- Keep [`src/types.ts`](src/types.ts) in step with the backend's `Admin/AdminContracts.cs`.

## Code

- TypeScript, strict. No `any` unless there's truly no way around it.
- Colours come from the variables at the top of [`src/styles.css`](src/styles.css) (the project palette), not new hex values.
- New dependencies need a reason in the PR. Pin exact versions (no `^`), and only use versions that have been out for at least two weeks.
