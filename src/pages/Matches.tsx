import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { IconX } from '@tabler/icons-react';
import { useApi } from '../api';
import { Card, CheatsBadge, Loader, SourceBadge } from '../components/common';
import { formatDateTime, formatDuration, formatNumber, heroName, timeAgo } from '../format';
import type { AdminHeroes, AdminMatchRow, PageResponse } from '../types';

const PAGE_SIZE = 25;
// Map layouts the game has today (MatchEndpoints only accepts lowercase ids, so new ones show up as they're added here).
const MAPS = ['classic', 'zones', 'delve', 'breach', 'tidewater', 'skyreach', 'frontier', 'gloamwood', 'ironpass', 'clockwork'];

// Filters live in the URL (?mode=PvP&hero=thessa&page=2), so a filtered list can be reloaded or shared.
const FILTERS = ['mode', 'map', 'hero', 'source', 'cheats', 'status', 'accountId'] as const;

export function Matches() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get('page')) || 1);
  const status = params.get('status') ?? 'finished';

  const query = new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE) });
  for (const key of FILTERS) {
    const value = params.get(key);
    if (value) query.set(key, value);
  }
  const matches = useApi<PageResponse<AdminMatchRow>>(`/admin/matches?${query}`);
  // Hero suggestions for the hero filter: every hero that has been played (bots too).
  const heroes = useApi<AdminHeroes>('/admin/heroes?includeBots=true');

  // The hero box only filters once you press Enter or leave it, not on every key.
  const [heroText, setHeroText] = useState(params.get('hero') ?? '');
  useEffect(() => setHeroText(params.get('hero') ?? ''), [params]);

  function setFilter(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete('page');
    setParams(next);
  }

  function setPage(n: number) {
    const next = new URLSearchParams(params);
    if (n > 1) next.set('page', String(n));
    else next.delete('page');
    setParams(next);
  }

  const data = matches.data;
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  const filtered = FILTERS.some((key) => params.get(key));

  return (
    <>
      <div className="page-head">
        <h1>Matches</h1>
        {filtered && <button type="button" onClick={() => setParams(new URLSearchParams())}>Clear filters</button>}
      </div>

      <div className="filters">
        <select value={params.get('mode') ?? ''} onChange={(e) => setFilter('mode', e.target.value)} aria-label="Mode">
          <option value="">All modes</option>
          <option value="PvP">PvP</option>
          <option value="PvE">PvE</option>
        </select>
        <select value={params.get('map') ?? ''} onChange={(e) => setFilter('map', e.target.value)} aria-label="Map">
          <option value="">All maps</option>
          {MAPS.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
        <input value={heroText} onChange={(e) => setHeroText(e.target.value)} list="hero-ids" placeholder="Hero (thessa)"
          aria-label="Hero" style={{ width: 150 }}
          onBlur={() => setFilter('hero', heroText.trim().toLowerCase())}
          onKeyDown={(e) => { if (e.key === 'Enter') setFilter('hero', heroText.trim().toLowerCase()); }} />
        <datalist id="hero-ids">
          {heroes.data?.heroes.map((h) => <option key={h.heroId} value={h.heroId}>{heroName(h.heroId)}</option>)}
        </datalist>
        <select value={params.get('source') ?? ''} onChange={(e) => setFilter('source', e.target.value)} aria-label="Source">
          <option value="">Server and client</option>
          <option value="server">Game server</option>
          <option value="client">Client (offline)</option>
        </select>
        <select value={params.get('cheats') ?? ''} onChange={(e) => setFilter('cheats', e.target.value)} aria-label="Cheats">
          <option value="">With and without cheats</option>
          <option value="false">Without cheats</option>
          <option value="true">Cheats used</option>
        </select>
        <select value={status} onChange={(e) => setFilter('status', e.target.value === 'finished' ? '' : e.target.value)} aria-label="Status">
          <option value="finished">Finished</option>
          <option value="unfinished">Unfinished</option>
          <option value="all">Finished and unfinished</option>
        </select>
        {params.get('accountId') && (
          <span className="chip">
            <Link to={`/players/${params.get('accountId')}`}>One player's matches</Link>
            <button type="button" aria-label="Show all players" onClick={() => setFilter('accountId', '')}><IconX size={14} /></button>
          </span>
        )}
      </div>

      <Card>
        <Loader loading={matches.loading && !data} error={matches.error} onRetry={matches.reload} />
        {data && data.items.length === 0 && (
          <div className="empty">{filtered ? 'No matches fit these filters.' : 'No finished matches yet.'}</div>
        )}
        {data && data.items.length > 0 && (
          <>
            <table>
              <thead>
                <tr><th>When</th><th>Mode</th><th>Map</th><th>Players</th><th>Length</th><th>Winner</th><th>Source</th></tr>
              </thead>
              <tbody>
                {data.items.map((m) => (
                  <tr key={m.matchId} className="clickable" onClick={() => navigate(`/matches/${m.matchId}`)}>
                    <td className="muted nowrap" title={formatDateTime(m.startedAt)}>{timeAgo(m.startedAt)}</td>
                    <td>{m.mode}</td>
                    <td>{m.mapLayout}</td>
                    <td><PlayerList match={m} /></td>
                    <td className="nowrap">{m.finished ? formatDuration(m.durationSeconds) : <span className="muted">not finished</span>}</td>
                    <td className="nowrap">{m.winnerTeam ? <TeamName team={m.winnerTeam} /> : <span className="muted">–</span>}</td>
                    <td className="row"><SourceBadge source={m.source} />{m.cheatsUsed && <CheatsBadge />}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="pager">
              <span>{formatNumber(data.total)} match{data.total === 1 ? '' : 'es'} · page {data.page} of {pages}</span>
              <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
              <button type="button" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
            </div>
          </>
        )}
      </Card>
    </>
  );
}

// The people in a match (linked to their pages), then how many bots.
export function PlayerList({ match }: { match: AdminMatchRow }) {
  const people = match.players.filter((p) => !p.isBot);
  return (
    <>
      {people.map((p, i) => (
        <span key={p.slot}>
          {i > 0 && ', '}
          {p.accountId
            ? <Link to={`/players/${p.accountId}`} onClick={(e) => e.stopPropagation()}>{p.username}</Link>
            : <span className="muted">guest</span>}
        </span>
      ))}
      {match.bots > 0 && <span className="muted">{people.length > 0 ? ' + ' : ''}{match.bots} bot{match.bots === 1 ? '' : 's'}</span>}
    </>
  );
}

export function TeamName({ team }: { team: string }) {
  return (
    <span className="row" style={{ gap: 6, display: 'inline-flex' }}>
      <i className={`team-dot ${team === 'Blue' ? 'blue' : 'red'}`} aria-hidden />{team}
    </span>
  );
}
