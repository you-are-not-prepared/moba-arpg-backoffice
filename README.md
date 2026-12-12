# moba-arpg-backoffice

The backoffice for the MOBA ARPG: a web app for admins to see players, matches, heroes, builds and flagged matches. It reads everything from the backend's admin endpoints ([you-are-not-prepared/moba-arpg-backend](https://github.com/you-are-not-prepared/moba-arpg-backend)).

React + TypeScript, built with Vite. The look uses the project palette ([icolorpalette.com/p/11395](https://icolorpalette.com/p/11395)) in a light and a dark theme; the colours of both live at the top of `src/styles.css`.

## Pages

| Page | Shows |
|---|---|
| Overview | Players, matches, active players and average match length; matches per day (PvP and PvE); hero win rates; the latest matches |
| Players | Every account, with search and sorting |
| Player | One account: level, MMR, stats, most played heroes, active sessions and the last 20 matches |
| Matches | Every match with filters (mode, map, hero, source, cheats, status), and a page per match with both teams' numbers and builds, and the map objectives taken (time, objective, team, who) |
| Heroes | Each hero's picks, pick rate, win rate and averages, sortable, with range, mode and bots filters |
| Builds | How often items, spells and mods end up in final builds and their win rates, with range, mode and hero filters |
| Flagged, Servers | Coming in later versions |

## Light and dark theme

The switch under the username in the sidebar picks **System** (the default, follows the operating system's setting), **Light** or **Dark**. The choice is saved in this browser's local storage (`moba.backoffice.theme`). A small script in `index.html` applies it before the page draws, so dark mode doesn't flash white; `src/theme.ts` takes over once the app runs, on every page including the login page.

## Running it

You need:
- **Node.js 24 or newer** ([nodejs.org](https://nodejs.org), the LTS version). On Windows: `winget install OpenJS.NodeJS.LTS`.
- **The backend running locally** on `http://localhost:8080`: in moba-arpg-backend, run `.\moba start`.
- **An admin account.** Register in the game (or with `POST /auth/register`), then in moba-arpg-backend run `.\moba admin <username>`.

Then, in this folder:

```powershell
npm install
npm run dev
```

Open http://localhost:5173 and log in with your game account. Accounts that aren't admins are turned away.

The dev server has to stay on port 5173: that's the address the backend allows (`Backoffice:Origins` in the backend). To use an API somewhere else, copy `.env.example` to `.env.local` and change `VITE_API_URL`.

| Command | Does |
|---|---|
| `npm run dev` | Dev server on http://localhost:5173, reloads on save |
| `npm run build` | Type-checks, then builds into `dist/` |
| `npm run typecheck` | Type-checks only |
| `npm run preview` | Serves the built `dist/` |

## Docker

The `Dockerfile` builds the app and serves it with nginx:

```powershell
docker build -t moba-backoffice --build-arg VITE_API_URL=http://localhost:8080 .
docker run --rm -p 127.0.0.1:8081:80 moba-backoffice
```

The API address is baked in when the image is built. Whatever address the backoffice is served from (here `http://localhost:8081`) has to be added to the backend's `Backoffice:Origins`, or the browser won't let it call the API.

## Login and sessions

Logging in creates a normal session on the backend, separate from the game's. The token is kept in this browser's local storage, so a reload keeps you logged in; "Log out" ends that session on the backend. If the session expires or an admin is taken away, the next call sends you back to the login page.

## Structure

```
src/
  api.ts            fetch wrapper (token, errors) and the useApi hook
  auth.tsx          login, logout, checking the saved session
  types.ts          the backend's JSON shapes (keep in step with its AdminContracts.cs)
  format.ts         numbers, dates, durations, hero names
  styles.css        palette (light and dark) and all styles
  theme.ts          the System / Light / Dark choice
  components/       Layout (sidebar) and small shared pieces
  pages/            one file per page
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for branches, issues and pull requests.
