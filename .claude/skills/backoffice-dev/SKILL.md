---
name: backoffice-dev
description: Run, change and test moba-arpg-backoffice (React 19 + TypeScript + Vite admin app) against the local moba-arpg-backend - starting the backend and the dev server, logging in with a throwaway admin without touching the user's own account, adding a page backed by a new /admin/* endpoint (AdminContracts.cs ↔ src/types.ts), the light/dark palette, and checking the result in the browser pane. Use for any change to this repo's pages, components or styles, for new admin endpoints the backoffice will show, and before saying a backoffice change works.
---

# Backoffice: run, change, test (moba-arpg-backoffice)

An admin web app that reads the backend's `/admin/*` endpoints. Stack: React 19.1, TypeScript 7 (strict), Vite 8, react-router 7, `@tabler/icons-react`. No other runtime dependencies, on purpose (see REVIEW.md).

## Running it

The paths below are the maintainer's Windows setup (the repos side by side in `C:\Project MOBA`, Git Bash, the browser pane of the Claude desktop app). On another machine, keep the same ports and adapt the paths.

1. **Node 24 or newer.** On Windows the installer puts it in `C:\Program Files\nodejs`, which Git Bash may not have on its PATH. If `node` isn't found, start each shell command with:
   ```bash
   export PATH="/c/Program Files/nodejs:$PATH"
   ```
2. **The backend** on http://localhost:8080: `curl -s localhost:8080/health` → `{"status":"ok"...}`. If it's down: Docker Desktop must be running ("failed to connect to the docker API" means it isn't; ask the user to start it), then `docker compose up -d` in `../moba-arpg-backend` (from Git Bash; `.\moba start` from PowerShell). If the change needs new backend code, rebuild it: `docker compose up -d --build api`.
3. **The dev server** on http://localhost:5173:
   - **Browser pane:** `preview_start {name: "backoffice"}`. The pane reads `.claude/launch.json` in the session's folder. The maintainer's `C:\Project MOBA\.claude\launch.json` has a `backoffice` entry (node + `node_modules/vite/bin/vite.js` + this folder, absolute paths with forward slashes, port 5173). If the session's folder has no such entry, add one in that file (it isn't part of this repo).
   - **Without the pane:** `npm run dev -- --port 5173 --strictPort` as a background command, then open http://localhost:5173 in whatever browser the session can drive.
   - The port must stay **5173**: it's the only origin the backend allows (`Backoffice:Origins`). On another port every call fails with a CORS error.
   - `npm install` first if `node_modules` is missing or `package.json` changed.

## Logging in without touching the user's account

The developer's own account (on the maintainer's machine: `mobatest`, an admin) stays out of tests. Never log in as it, never use **Log out** while it's the session in the pane (that ends the session on the backend), and never change its data.

The browser pane keeps `localStorage` between sessions, so the user may already be logged in there (`moba.backoffice.token`). Before logging in as a tester, set that token aside, and put it back afterwards:

```js
// in the pane (javascript_tool), before:
const t = localStorage.getItem('moba.backoffice.token'); if (t) localStorage.setItem('moba.backoffice.token.aside', t); localStorage.removeItem('moba.backoffice.token'); location.reload();
// after:
const a = localStorage.getItem('moba.backoffice.token.aside'); if (a) { localStorage.setItem('moba.backoffice.token', a); localStorage.removeItem('moba.backoffice.token.aside'); } else localStorage.removeItem('moba.backoffice.token'); location.reload();
```

A throwaway admin, from Git Bash (names must start with `tester_`; the game repo's `pvp-e2e-test` skill has the same helpers as `tester_create` / `tester_delete`):

```bash
curl -s -X POST localhost:8080/auth/register -H "Content-Type: application/json" \
  -d '{"email":"tester_bo@example.com","username":"tester_bo","password":"Testpass123!"}' >/dev/null
docker exec -i moba-db-1 psql -U moba -d moba -c "UPDATE accounts SET is_admin = true WHERE username = 'tester_bo'"
```

(`.\moba admin <name>` does the same from PowerShell, but `moba.ps1` is blocked by the execution policy when started from Git Bash.) Log in on the page with those details, or call the API directly: `curl -s -X POST localhost:8080/auth/login -H "Content-Type: application/json" -d '{"login":"tester_bo","password":"Testpass123!"}'` (the answer's `token` goes in `Authorization: Bearer`).

**Afterwards (always):** put the user's token back (above), then delete **only the tester this test created** (another session may be running its own `tester_*` accounts), with any matches, sessions and profile it has. This is the same SQL as the game repo's `tester_delete`:

```bash
docker exec -i moba-db-1 psql -U moba -d moba -v ON_ERROR_STOP=1 -v name=tester_bo <<'SQL'
BEGIN;
DELETE FROM matches WHERE id IN (SELECT mp.match_id FROM match_players mp JOIN accounts a ON a.id = mp.account_id WHERE a.username = :'name');
DELETE FROM sessions WHERE account_id IN (SELECT id FROM accounts WHERE username = :'name');
DELETE FROM player_profiles WHERE account_id IN (SELECT id FROM accounts WHERE username = :'name');
DELETE FROM accounts WHERE username = :'name';
COMMIT;
SQL
```

The backoffice only reads, so tests normally create no matches. If a test needs matches, create them with the game's pvp-e2e-test flow; the SQL above removes them with the tester. The local DB holds 32 real matches (as of 2026-12-07): leave them alone.

## Code map

```
src/
  api.ts          apiFetch + useApi(path): adds the token, maps errors to ApiFailure, fires moba:session-ended on 401
  auth.tsx        login, logout, checking the saved session (admins only)
  types.ts        the backend's JSON shapes; mirror of moba-arpg-backend src/Moba.Api/Admin/AdminContracts.cs
  format.ts       formatNumber, formatPercent, formatDate(Time), formatDuration, timeAgo, kda, heroName, itemName, initials
  styles.css      both themes' colour tokens at the top, then all styles
  theme.ts        System / Light / Dark (localStorage moba.backoffice.theme)
  components/     Layout (sidebar, NAV list), ThemeSwitch, common.tsx (Tile, Card, Loader, ResultBadge, SourceBadge, CheatsBadge, WinRateCell)
  pages/          one file per page; App.tsx holds the routes
```

## Adding a page (with a new admin endpoint)

1. **Backend first** (moba-arpg-backend, its own branch and PR, same branch name): add the record types to `src/Moba.Api/Admin/AdminContracts.cs` and the handler to `AdminEndpoints.cs` under the `/admin` group (it already requires the Admin policy). Lists return `PageResponse<T>` (`{items,total,page,pageSize}`). Add the endpoint to the backend README's API table. Test it with curl as the tester admin.
2. **Types:** mirror the new records in `src/types.ts`, same field names in camelCase, same nullability.
3. **Page:** `src/pages/<Name>.tsx`. Copy the closest existing page:
   - a sortable stats table with filters → `Heroes.tsx` or `Builds.tsx`
   - a paged list with filters → `Matches.tsx` or `Players.tsx`
   - one record → `MatchDetail.tsx` or `PlayerDetail.tsx`

   Fetch with `useApi<T>(path)` (path `null` = don't fetch yet). Keep filters, sorting and paging in the URL with `useSearchParams`. Show `<Loader>` while loading and on errors, and an `empty` message when there's no data. Reuse `common.tsx` and `format.ts` instead of new helpers.
4. **Route and nav:** add the route in `App.tsx` (inside `RequireAdmin` → `Layout`) and the entry in `NAV` in `components/Layout.tsx` (a Tabler icon; drop `soon: true` when replacing a "coming soon" page, and its `ComingSoon` route).
5. **Docs:** the Pages table and, if new folders or files matter, the Structure section in `README.md`.
6. **Check:** `npm run build` (type-checks too) must pass, then look at it in the pane (below).

## The look

The palette is the user's (icolorpalette.com/p/11395) in the light "Direction B" design, plus a dark theme. All colours are CSS variables at the top of `src/styles.css` (`:root` light, `:root[data-theme='dark']` dark):
- page `#faf6fd`, white cards with a thin `#e4d2f2` border, stat tiles `#f0e4f8`
- sidebar `#431b6f`, active item `#56228f` with a gold `#eab016` left bar
- data and accents violet `#8f3ec9` / purple `#6b2f9e`; wins and highlights gold (`#eab016`, tint `#f5da93` with `#413105` text)

Use the variables, never raw hex in components, and check new styles in **both** themes (the switch under the username, or `document.documentElement.dataset.theme = 'dark'`).

## Checking in the browser pane

- `read_page` / `get_page_text` for content, `read_console_messages` for errors, `read_network_requests` with `urlPattern: "/admin/"` for the calls and their status.
- A screenshot of each changed page for the PR (light theme; add dark when styles changed). Phone width (`resize_window` mobile) if the layout changed; reset with `desktop` afterwards.

## Pitfalls

- **Vite misses some edits:** files written by a script (Python, sed) are sometimes not picked up and the page keeps the old CSS or code. `touch` the file, or reload the page.
- **401 → login page:** the tester's session expired or lost admin. Log in again.
- **CORS errors:** wrong port, or the backend's `Backoffice:Origins` doesn't list the origin.
- **`npm install` of new packages:** exact versions only (no `^`/`~`), releases at least 2 weeks old, and `package-lock.json` in the same commit (REVIEW.md).
- **`dist/`** is build output and ignored; never commit it.
