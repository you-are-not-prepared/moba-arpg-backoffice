import { useSearchParams } from 'react-router';
import { useApi } from '../api';
import { Card, Loader, Tile, WinRateCell } from '../components/common';
import { formatNumber, formatPercent, heroName, itemName } from '../format';
import type { AdminBuilds, AdminHeroes, BuildPartStats, ModStats, SpellRankStats, SpellStats } from '../types';

// Below this many builds a win rate is mostly noise, so it's shown faded with a note.
const MIN_BUILDS = 10;
const RANGES = [7, 30, 90] as const;

// The best win rate among parts with enough builds to trust it.
function bestOf<T extends BuildPartStats>(parts: T[]): T | null {
  const trusted = parts.filter((p) => p.builds >= MIN_BUILDS);
  return trusted.length ? trusted.reduce((a, b) => (b.winRate > a.winRate ? b : a)) : null;
}

export function Builds() {
  const [params, setParams] = useSearchParams();
  const days = params.get('days') ?? '30';
  const mode = params.get('mode') ?? '';
  const hero = params.get('hero') ?? '';

  const update = (key: string, value: string, fallback = '') => {
    const next = new URLSearchParams(params);
    if (value === fallback) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const query = new URLSearchParams();
  if (days !== 'all') query.set('days', days);
  if (mode) query.set('mode', mode);
  if (hero) query.set('hero', hero);
  const builds = useApi<AdminBuilds>(`/admin/builds?${query}`);
  // Every hero ever played, for the hero picker.
  const heroes = useApi<AdminHeroes>('/admin/heroes');
  const heroIds = [...new Set([...(heroes.data?.heroes.map((h) => h.heroId) ?? []), ...(hero ? [hero] : [])])]
    .sort((a, b) => heroName(a).localeCompare(heroName(b)));

  const data = builds.data;
  const maxRank = Math.max(1, ...(data?.spells.flatMap((s) => s.ranks.map((r) => r.rank)) ?? []));

  return (
    <>
      <div className="page-head">
        <h1>Builds</h1>
        <div className="filters">
          <select value={days} onChange={(e) => update('days', e.target.value, '30')} aria-label="Time range">
            {RANGES.map((d) => <option key={d} value={d}>Last {d} days</option>)}
            <option value="all">All time</option>
          </select>
          <select value={mode} onChange={(e) => update('mode', e.target.value)} aria-label="Mode">
            <option value="">PvP and PvE</option>
            <option value="PvP">PvP</option>
            <option value="PvE">PvE</option>
          </select>
          <select value={hero} onChange={(e) => update('hero', e.target.value)} aria-label="Hero">
            <option value="">All heroes</option>
            {heroIds.map((id) => <option key={id} value={id}>{heroName(id)}</option>)}
          </select>
        </div>
      </div>

      <Loader loading={builds.loading && !data} error={builds.error} onRetry={builds.reload} />
      {data && (
        <>
          <div className="tiles">
            <Tile label="Builds counted" value={formatNumber(data.builds)}
              note={data.withoutBuild ? `${formatNumber(data.withoutBuild)} older without a build`
                : data.builds ? 'every player had one' : 'no players in this range'} />
            <MostCommon label="Most common item" part={data.items[0]} />
            <MostCommon label="Most common spell" part={data.spells[0]} />
            <MostCommon label="Most common mod" part={data.mods[0]} />
          </div>

          {data.builds === 0 ? (
            <Card>
              <div className="empty">
                No recorded builds {hero ? `for ${heroName(hero)} ` : ''}in finished matches without cheats in this range.
              </div>
            </Card>
          ) : (
            <>
              <Card title="Spells">
                <SpellTable spells={data.spells} maxRank={maxRank} />
              </Card>
              <div className="grid-2 wide-second">
                <Card title="Items">
                  <ItemTable items={data.items} />
                </Card>
                <Card title="Mods">
                  <ModTable mods={data.mods} />
                </Card>
              </div>
              <p className="faint table-note">
                Final builds of players (bots left out) in finished matches without cheats{hero ? `, ${heroName(hero)} only` : ''}.
                Each item, spell or mod counts once per build it's in; pick rate is the share of the {formatNumber(data.builds)} builds.
                Win rates from fewer than {MIN_BUILDS} builds are faded. The line on each bar marks 50%.
              </p>
            </>
          )}
        </>
      )}
    </>
  );
}

function MostCommon({ label, part }: { label: string; part: BuildPartStats | undefined }) {
  return (
    <Tile label={label} value={part ? itemName(part.id) : '–'}
      note={part ? `in ${formatPercent(part.pickRate)} of builds` : 'none recorded'} />
  );
}

function SpellTable({ spells, maxRank }: { spells: SpellStats[]; maxRank: number }) {
  if (spells.length === 0) return <div className="empty">No spells in these builds.</div>;
  const best = bestOf(spells);
  return (
    <div className="table-scroll">
      <table className="build-table">
        <thead>
          <tr>
            <th>Spell</th><th>Builds</th><th>Pick rate</th><th>Win rate</th>
            <th title="Average final rank">Avg rank</th><th title="How many builds ended at each rank">Final rank</th>
          </tr>
        </thead>
        <tbody>
          {spells.map((s) => (
            <tr key={s.id}>
              <td><b>{itemName(s.id)}</b></td>
              <td>{formatNumber(s.builds)}</td>
              <td>{formatPercent(s.pickRate)}</td>
              <WinRateCell rate={s.winRate} count={s.builds} min={MIN_BUILDS} unit="build" best={s === best} />
              <td>{s.avgRank.toFixed(1)}</td>
              <td><RankBars ranks={s.ranks} total={s.builds} maxRank={maxRank} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// One small column per rank (0 = in a slot but never learned), as tall as its share of the spell's builds.
function RankBars({ ranks, total, maxRank }: { ranks: SpellRankStats[]; total: number; maxRank: number }) {
  const byRank = new Map(ranks.map((r) => [r.rank, r]));
  return (
    <div className="rank-bars">
      {Array.from({ length: maxRank + 1 }, (_, rank) => {
        const r = byRank.get(rank);
        const share = r ? r.builds / total : 0;
        const title = r
          ? `Rank ${rank}: ${r.builds} build${r.builds === 1 ? '' : 's'} (${formatPercent(share)}), ${formatPercent(r.winRate)} won`
          : `Rank ${rank}: none`;
        return (
          <div key={rank} className="rank-col" title={title}>
            <div className="rank-bar"><div style={{ height: `${share * 100}%` }} /></div>
            <span>{rank}</span>
          </div>
        );
      })}
    </div>
  );
}

function ItemTable({ items }: { items: BuildPartStats[] }) {
  if (items.length === 0) return <div className="empty">No items in these builds.</div>;
  const best = bestOf(items);
  return (
    <div className="table-scroll">
      <table className="build-table">
        <thead><tr><th>Item</th><th>Builds</th><th>Pick rate</th><th>Win rate</th></tr></thead>
        <tbody>
          {items.map((i) => (
            <tr key={i.id}>
              <td><b>{itemName(i.id)}</b></td>
              <td>{formatNumber(i.builds)}</td>
              <td>{formatPercent(i.pickRate)}</td>
              <WinRateCell rate={i.winRate} count={i.builds} min={MIN_BUILDS} unit="build" best={i === best} />
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ModTable({ mods }: { mods: ModStats[] }) {
  if (mods.length === 0) return <div className="empty">No mods in these builds.</div>;
  const best = bestOf(mods);
  return (
    <div className="table-scroll">
      <table className="build-table">
        <thead><tr><th>Mod</th><th>Builds</th><th>Win rate</th><th>Socketed in</th></tr></thead>
        <tbody>
          {mods.map((m) => (
            <tr key={m.id}>
              <td><b>{itemName(m.id)}</b><div className="faint few-note">{formatPercent(m.pickRate)} of builds</div></td>
              <td>{formatNumber(m.builds)}</td>
              <WinRateCell rate={m.winRate} count={m.builds} min={MIN_BUILDS} unit="build" best={m === best} />
              <td className="wrap">
                <div className="build-group">
                  {m.spells.map((s) => (
                    <span key={s.spellId} className="item-chip" title={`${s.builds} build${s.builds === 1 ? '' : 's'}, ${formatPercent(s.winRate)} won`}>
                      {itemName(s.spellId)} <span className="mod">×{s.builds}</span>
                    </span>
                  ))}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
