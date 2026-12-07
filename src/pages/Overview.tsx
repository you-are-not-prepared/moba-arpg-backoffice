import { useState } from 'react';
import { Link } from 'react-router';
import { useApi } from '../api';
import { Card, CheatsBadge, Loader, SourceBadge, Tile } from '../components/common';
import { formatDuration, formatNumber, formatPercent, heroName, timeAgo } from '../format';
import type { AdminHeroes, AdminMatchRow, AdminOverview, MatchesPerDay, PageResponse } from '../types';

const RANGES = [7, 30, 90] as const;

export function Overview() {
  const [days, setDays] = useState<number>(7);
  const overview = useApi<AdminOverview>(`/admin/overview?days=${days}`);
  const heroes = useApi<AdminHeroes>(`/admin/heroes?days=${days}`);
  const recent = useApi<PageResponse<AdminMatchRow>>('/admin/matches?pageSize=6');
  const o = overview.data;

  return (
    <>
      <div className="page-head">
        <h1>Overview</h1>
        <select value={days} onChange={(e) => setDays(Number(e.target.value))} aria-label="Time range">
          {RANGES.map((d) => <option key={d} value={d}>Last {d} days</option>)}
        </select>
      </div>

      <Loader loading={overview.loading && !o} error={overview.error} onRetry={overview.reload} />
      {o && (
        <div className="tiles">
          <Tile label="Players" value={formatNumber(o.players)} note={`+${formatNumber(o.newPlayers)} in ${o.days} days`} />
          <Tile label="Matches" value={formatNumber(o.matchesInRange)} note={`${formatNumber(o.matches)} all time`} />
          <Tile label="Active players" value={formatNumber(o.activePlayers)} note={`logged in, last ${o.days} days`} />
          <Tile label="Avg match" value={o.matchesInRange ? formatDuration(o.averageDurationSeconds) : '–'}
            note={o.cheatMatchesInRange ? `${o.cheatMatchesInRange} with cheats` : 'no cheat matches'} />
        </div>
      )}

      <div className="grid-2">
        <Card title="Matches per day" action={
          <span>
            <span className="legend"><i style={{ background: 'var(--violet)' }} />PvP</span>
            <span className="legend"><i style={{ background: 'var(--gold)' }} />PvE</span>
          </span>
        }>
          {o ? <MatchesChart days={o.matchesPerDay} /> : <div className="empty">Loading…</div>}
        </Card>

        <Card title="Hero win rate">
          <Loader loading={heroes.loading && !heroes.data} error={heroes.error} onRetry={heroes.reload} />
          {heroes.data && <HeroWinRates data={heroes.data} />}
        </Card>
      </div>

      <Card title="Recent matches">
        <Loader loading={recent.loading && !recent.data} error={recent.error} onRetry={recent.reload} />
        {recent.data && <RecentMatches matches={recent.data.items} />}
      </Card>
    </>
  );
}

function MatchesChart({ days }: { days: MatchesPerDay[] }) {
  const max = Math.max(1, ...days.map((d) => d.pvE + d.pvP));
  const short = days.length <= 7;
  if (days.every((d) => d.pvE + d.pvP === 0)) {
    return <div className="empty" style={{ height: 180, display: 'grid', placeItems: 'center' }}>No finished matches in this range.</div>;
  }
  // With many days, label only every few columns so the labels stay readable.
  const every = short ? 1 : Math.ceil(days.length / 10);
  const label = (iso: string) => {
    const date = new Date(`${iso}T00:00:00`);
    return short ? date.toLocaleDateString(undefined, { weekday: 'short' }) : String(date.getDate());
  };

  return (
    <>
      <div className="chart" style={{ gap: short ? 10 : 2 }}>
        {days.map((d) => (
          <div key={d.day} className="chart-col" title={`${d.day}: ${d.pvP} PvP, ${d.pvE} PvE`}>
            {d.pvE > 0 && <div className="pve" style={{ height: `${(d.pvE / max) * 100}%` }} />}
            {d.pvP > 0 && <div className="pvp" style={{ height: `${(d.pvP / max) * 100}%` }} />}
          </div>
        ))}
      </div>
      <div className="chart-labels" style={{ gap: short ? 10 : 2 }}>
        {days.map((d, i) => <span key={d.day}>{i % every === 0 ? label(d.day) : ''}</span>)}
      </div>
    </>
  );
}

function HeroWinRates({ data }: { data: AdminHeroes }) {
  if (data.heroes.length === 0) {
    return <div className="empty">No finished matches without cheats in this range.</div>;
  }
  const top = data.heroes.slice(0, 6);
  const best = Math.max(...top.map((h) => h.winRate));
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '80px minmax(0,1fr) 44px', gap: '10px 10px', alignItems: 'center' }}>
      {top.map((h) => (
        <div key={h.heroId} style={{ display: 'contents' }}>
          <span title={`${h.picks} picks`}>{heroName(h.heroId)}</span>
          <div className="bar-track">
            <div className={`bar-fill${h.winRate === best ? ' gold' : ''}`} style={{ width: `${h.winRate * 100}%` }} />
          </div>
          <span style={{ textAlign: 'right' }}>{formatPercent(h.winRate)}</span>
        </div>
      ))}
      <span className="faint" style={{ gridColumn: '1 / -1', fontSize: 12 }}>
        Most picked heroes, from {formatNumber(data.matches)} matches without cheats (bots left out)
      </span>
    </div>
  );
}

function RecentMatches({ matches }: { matches: AdminMatchRow[] }) {
  if (matches.length === 0) return <div className="empty">No finished matches yet.</div>;
  return (
    <table>
      <thead>
        <tr><th>When</th><th>Mode</th><th>Map</th><th>Players</th><th>Length</th><th>Source</th></tr>
      </thead>
      <tbody>
        {matches.map((m) => {
          const people = m.players.filter((p) => !p.isBot);
          return (
            <tr key={m.matchId}>
              <td className="muted">{timeAgo(m.startedAt)}</td>
              <td>{m.mode}</td>
              <td>{m.mapLayout}</td>
              <td>
                {people.map((p, i) => (
                  <span key={p.slot}>
                    {i > 0 && ', '}
                    {p.accountId ? <Link to={`/players/${p.accountId}`}>{p.username}</Link> : <span className="muted">guest</span>}
                  </span>
                ))}
                {m.bots > 0 && <span className="muted">{people.length > 0 ? ' + ' : ''}{m.bots} bot{m.bots === 1 ? '' : 's'}</span>}
              </td>
              <td>{formatDuration(m.durationSeconds)}</td>
              <td className="row"><SourceBadge source={m.source} />{m.cheatsUsed && <CheatsBadge />}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
