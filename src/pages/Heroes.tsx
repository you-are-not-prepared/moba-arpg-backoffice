import { IconArrowDown, IconArrowUp } from '@tabler/icons-react';
import type { ReactNode } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useApi } from '../api';
import { Card, Loader, Tile } from '../components/common';
import { formatNumber, formatPercent, heroName } from '../format';
import type { AdminHeroes, AdminHeroStats } from '../types';

// Below this many picks a win rate is mostly noise, so it's shown faded with a note.
const MIN_PICKS = 10;
const RANGES = [7, 30, 90] as const;

type SortKey = 'hero' | 'picks' | 'winRate' | 'wins' | 'avgKills' | 'avgDeaths' | 'avgAssists' | 'avgCreepScore' | 'avgHeroDamage';

const COLUMNS: { key: SortKey | null; label: string; title?: string }[] = [
  { key: 'hero', label: 'Hero' },
  { key: 'picks', label: 'Picks' },
  { key: null, label: 'Pick rate', title: 'Picks per counted match (same order as picks)' },
  { key: 'winRate', label: 'Win rate' },
  { key: 'wins', label: 'Wins' },
  { key: 'avgKills', label: 'K', title: 'Average kills' },
  { key: 'avgDeaths', label: 'D', title: 'Average deaths' },
  { key: 'avgAssists', label: 'A', title: 'Average assists' },
  { key: 'avgCreepScore', label: 'CS', title: 'Average creep score' },
  { key: 'avgHeroDamage', label: 'Hero damage', title: 'Average damage to heroes' },
];
const SORT_KEYS = new Set<string>(COLUMNS.flatMap((c) => (c.key ? [c.key] : [])));

function sortValue(h: AdminHeroStats, key: SortKey): number | string {
  return key === 'hero' ? heroName(h.heroId) : h[key];
}

export function Heroes() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();

  // Everything lives in the URL so a view can be bookmarked or shared.
  const days = params.get('days') ?? '30';
  const mode = params.get('mode') ?? '';
  const bots = params.get('bots') === 'true';
  const sortParam = params.get('sort') ?? 'picks';
  const sort: SortKey = SORT_KEYS.has(sortParam) ? (sortParam as SortKey) : 'picks';
  const asc = params.get('dir') ? params.get('dir') === 'asc' : sort === 'hero';

  const update = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) {
      if (v === null || v === '') next.delete(k);
      else next.set(k, v);
    }
    setParams(next, { replace: true });
  };

  const query = new URLSearchParams();
  if (days !== 'all') query.set('days', days);
  if (mode) query.set('mode', mode);
  if (bots) query.set('includeBots', 'true');
  const heroes = useApi<AdminHeroes>(`/admin/heroes?${query}`);
  const data = heroes.data;

  const onSort = (key: SortKey) => {
    // Same column flips the direction; a new column starts high to low (names A to Z).
    const nextAsc = key === sort ? !asc : key === 'hero';
    update({ sort: key === 'picks' ? null : key, dir: nextAsc === (key === 'hero') ? null : nextAsc ? 'asc' : 'desc' });
  };

  const rows = data ? [...data.heroes].sort((a, b) => {
    const x = sortValue(a, sort), y = sortValue(b, sort);
    const cmp = typeof x === 'string' ? x.localeCompare(y as string) : x - (y as number);
    return (asc ? cmp : -cmp) || b.picks - a.picks || a.heroId.localeCompare(b.heroId);
  }) : [];

  const trusted = data?.heroes.filter((h) => h.picks >= MIN_PICKS) ?? [];
  const best = trusted.length ? trusted.reduce((a, b) => (b.winRate > a.winRate ? b : a)) : null;
  const totalPicks = data?.heroes.reduce((sum, h) => sum + h.picks, 0) ?? 0;

  const openMatches = (heroId: string) => {
    const q = new URLSearchParams({ hero: heroId, cheats: 'false' });
    if (mode) q.set('mode', mode);
    navigate(`/matches?${q}`);
  };

  return (
    <>
      <div className="page-head">
        <h1>Heroes</h1>
        <div className="filters">
          <select value={days} onChange={(e) => update({ days: e.target.value === '30' ? null : e.target.value })} aria-label="Time range">
            {RANGES.map((d) => <option key={d} value={d}>Last {d} days</option>)}
            <option value="all">All time</option>
          </select>
          <select value={mode} onChange={(e) => update({ mode: e.target.value })} aria-label="Mode">
            <option value="">PvP and PvE</option>
            <option value="PvP">PvP</option>
            <option value="PvE">PvE</option>
          </select>
          <label className="check">
            <input type="checkbox" checked={bots} onChange={(e) => update({ bots: e.target.checked ? 'true' : null })} />
            Include bots
          </label>
        </div>
      </div>

      <Loader loading={heroes.loading && !data} error={heroes.error} onRetry={heroes.reload} />
      {data && (
        <>
          <div className="tiles">
            <Tile label="Matches counted" value={formatNumber(data.matches)} note="finished, without cheats" />
            <Tile label="Heroes played" value={data.heroes.length} note={`${formatNumber(totalPicks)} picks`} />
            <Tile label="Most picked" value={data.heroes[0] ? heroName(data.heroes[0].heroId) : '–'}
              note={data.heroes[0] ? `${formatNumber(data.heroes[0].picks)} picks` : 'no picks yet'} />
            <Tile label="Best win rate" value={best ? heroName(best.heroId) : '–'}
              note={best ? `${formatPercent(best.winRate)} over ${formatNumber(best.picks)} picks` : `no hero has ${MIN_PICKS}+ picks`} />
          </div>

          <Card>
            {rows.length === 0 ? (
              <div className="empty">No finished matches without cheats in this range.</div>
            ) : (
              <>
                <table className="hero-table">
                  <thead>
                    <tr>
                      {COLUMNS.map(({ key, label, title }) => key
                        ? <SortHeader key={label} active={sort === key} asc={asc} title={title} onClick={() => onSort(key)}>{label}</SortHeader>
                        : <th key={label} title={title}>{label}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((h) => {
                      const few = h.picks < MIN_PICKS;
                      return (
                        <tr key={h.heroId} className="clickable" onClick={() => openMatches(h.heroId)}
                          title={`Open ${heroName(h.heroId)}'s matches`}>
                          <td><b>{heroName(h.heroId)}</b></td>
                          <td>{formatNumber(h.picks)}</td>
                          <td>{data.matches ? formatPercent(h.picks / data.matches) : '–'}</td>
                          <td className="winrate-cell">
                            <div className="winrate">
                              <div className="bar-track">
                                <div className={`bar-fill${few ? ' faded' : h === best ? ' gold' : ''}`} style={{ width: `${h.winRate * 100}%` }} />
                                <i className="bar-mark" aria-hidden="true" />
                              </div>
                              <span className={few ? 'muted' : undefined}>{formatPercent(h.winRate)}</span>
                            </div>
                            {few && <div className="faint few-note">only {h.picks} pick{h.picks === 1 ? '' : 's'}</div>}
                          </td>
                          <td>{formatNumber(h.wins)}</td>
                          <td>{h.avgKills.toFixed(1)}</td>
                          <td>{h.avgDeaths.toFixed(1)}</td>
                          <td>{h.avgAssists.toFixed(1)}</td>
                          <td>{h.avgCreepScore.toFixed(1)}</td>
                          <td>{formatNumber(h.avgHeroDamage)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <p className="faint table-note">
                  Counts finished matches without cheats{bots ? '' : ', players only (bots left out)'}.
                  Win rates from fewer than {MIN_PICKS} picks are faded. The line on each bar marks 50%.
                  Click a hero to see its matches.
                </p>
              </>
            )}
          </Card>
        </>
      )}
    </>
  );
}

function SortHeader({ active, asc, title, onClick, children }: {
  active: boolean; asc: boolean; title?: string; onClick: () => void; children: ReactNode;
}) {
  return (
    <th aria-sort={active ? (asc ? 'ascending' : 'descending') : undefined} title={title}>
      <button type="button" className={`sort-btn${active ? ' active' : ''}`} onClick={onClick}>
        {children}
        {active && (asc ? <IconArrowUp size={13} aria-hidden /> : <IconArrowDown size={13} aria-hidden />)}
      </button>
    </th>
  );
}
