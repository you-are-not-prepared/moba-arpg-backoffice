# Review rules

What the automated PR review (`.github/workflows/claude-review.yml`) checks in this repo, on top of correctness. People reviewing PRs can use it as a checklist too. The general rules for branches, issues and PRs are in [CONTRIBUTING.md](CONTRIBUTING.md).

## PR rules

- The title starts with the issue number: `#5 Add the matches page`.
- A PR into `dev` doesn't say `Closes #N` (it does nothing there; issues close at release).
- The description says what changed and how it was tested, with a screenshot for visible changes.

## Packages

- New or changed npm packages use **exact versions** (no `^` or `~`) of releases that are **at least 2 weeks old**, and `package-lock.json` changes with them.
- No new package for something a few lines of code or an existing dependency already does.

## Code

- **Bugs first:** wrong logic, missed edge cases (empty lists, no data in a range, a match without a winner, bots without an account), and stale or racing requests when filters change.
- **Talking to the API:** every request goes through `src/api.ts`, which adds the admin token and handles errors. No other API URLs or tokens are hardcoded. The token is only stored by `src/api.ts` (in `localStorage`), and it's never logged or put in a URL.
- **Types:** the types in `src/types.ts` match the backend contracts they mirror (`moba-arpg-backend`, `*Contracts.cs`). A PR that needs a backend change links the backend PR.
- **URL state:** filters and sorting live in the URL (`useSearchParams`), so links and the back button keep them.
- **Shared pieces:** reuse the components in `src/components` (tiles, cards, loaders, badges, win-rate cells) and the formatters in `src/format.ts` instead of copying them.
- **Loading and errors:** each page shows a loader while waiting and a clear message when a request fails or returns nothing.
- **Accessibility:** clickable rows and icon-only buttons work with the keyboard and have a label.
- **Build:** `npm run build` passes, which type-checks too.

## Not worth a comment

- Formatting and naming preferences, unless they make the code misleading.
- Styling choices that match the existing design (light purple and gold).
- Issues in code the PR doesn't change. Mention a serious one in the summary instead.
