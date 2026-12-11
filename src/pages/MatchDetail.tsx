import { Link, useParams } from 'react-router';
import { IconChevronRight, IconCrown } from '@tabler/icons-react';
import { useApi } from '../api';
import { Card, CheatsBadge, Loader, SourceBadge, Tile } from '../components/common';
import { formatClock, formatDateTime, formatDuration, formatNumber, heroName, itemName, kda, objectiveName } from '../format';
import type { AdminMatchDetail, AdminMatchPlayer, ObjectiveTake, PlayerBuild } from '../types';
import { TeamName } from './Matches';

const SPELL_KEYS = ['Q', 'W', 'E', 'R'];

export function MatchDetail() {
  const { id } = useParams();
  const match = useApi<AdminMatchDetail>(id ? `/admin/matches/${id}` : null);
  const m = match.data;
  const bots = m ? m.players.filter((p) => p.isBot).length : 0;

  return (
    <>
      <div className="crumbs">
        <Link to="/matches">Matches</Link>
        <IconChevronRight size={14} aria-hidden />
        <span style={{ color: 'var(--text)' }}>{m ? `${m.mode} on ${m.mapLayout}` : '…'}</span>
      </div>

      <Loader loading={match.loading && !m} error={match.error} onRetry={match.reload} />
      {m && (
        <>
          <section className="card">
            <div className="row" style={{ flexWrap: 'wrap' }}>
              <h1>{m.mode} on {m.mapLayout}</h1>
              <SourceBadge source={m.source} />
              {m.cheatsUsed && <CheatsBadge />}
              {!m.endedAt && <span className="badge purple">Not finished</span>}
            </div>
            <div className="muted" style={{ marginTop: 4 }}>
              Started {formatDateTime(m.startedAt)}
              {m.source === 'server'
                ? ' · recorded by a game server'
                : <> · reported by {m.createdById ? <Link to={`/players/${m.createdById}`}>{m.createdBy}</Link> : 'a deleted account'}'s game</>}
            </div>
          </section>

          <div className="tiles">
            <Tile label="Winner" value={m.winnerTeam ? <TeamName team={m.winnerTeam} /> : '–'} />
            <Tile label="Length" value={m.endedAt ? formatDuration(m.durationSeconds) : '–'} />
            <Tile label="Players" value={m.players.length - bots} note={`${bots} bot${bots === 1 ? '' : 's'}`} />
            <Tile label="Kills" value={formatNumber(m.players.reduce((sum, p) => sum + p.kills, 0))} note="all players" />
          </div>

          {!m.endedAt && (
            <div className="card muted">
              This match was started but never got a result (left early or the game closed), so it has no numbers and never counts.
            </div>
          )}

          {['Blue', 'Red'].map((team) => {
            const players = m.players.filter((p) => p.team === team);
            if (players.length === 0) return null;
            const won = m.winnerTeam === team;
            return (
              <Card key={team} title={`${team} team`} action={won ? <span className="badge gold row"><IconCrown size={14} aria-hidden /> Won</span> : undefined}>
                <TeamTable players={players} finished={m.endedAt !== null} />
              </Card>
            );
          })}

          {m.objectives && m.objectives.length > 0 && (
            <Card title="Objectives">
              <ObjectivesTable takes={m.objectives} players={m.players} />
            </Card>
          )}
        </>
      )}
    </>
  );
}

// Map objectives taken (game#51), in match order.
function ObjectivesTable({ takes, players }: { takes: ObjectiveTake[]; players: AdminMatchPlayer[] }) {
  return (
    <table>
      <thead>
        <tr><th>Time</th><th>Objective</th><th>Team</th><th>Taken by</th></tr>
      </thead>
      <tbody>
        {takes.map((t, i) => {
          const by = t.slot >= 0 ? players.find((p) => p.slot === t.slot) : undefined;
          return (
            <tr key={i}>
              <td>{formatClock(t.atSeconds)}</td>
              <td><strong>{objectiveName(t.objective)}</strong></td>
              <td><TeamName team={t.team} /></td>
              <td>{by ? heroName(by.heroId) : <span className="muted">The team</span>}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function TeamTable({ players, finished }: { players: AdminMatchPlayer[]; finished: boolean }) {
  return (
    <table className="team-table">
      <thead>
        <tr>
          <th>Player</th><th>Hero</th><th>Level</th><th>K/D/A</th><th>KDA</th><th>CS</th>
          <th>Hero damage</th><th>Total damage</th><th>Taken</th>
        </tr>
      </thead>
      <tbody>
        {players.map((p) => (
          <PlayerRows key={p.slot} player={p} finished={finished} />
        ))}
      </tbody>
    </table>
  );
}

function PlayerRows({ player: p, finished }: { player: AdminMatchPlayer; finished: boolean }) {
  const who = p.isBot
    ? <span className="muted">Bot</span>
    : p.accountId ? <Link to={`/players/${p.accountId}`}>{p.username}</Link> : <span className="muted">Guest</span>;
  const dash = <span className="muted">–</span>;
  return (
    <>
      <tr>
        <td>{who}</td>
        <td><strong>{heroName(p.heroId)}</strong></td>
        <td>{finished ? p.level : dash}</td>
        <td>{finished ? `${p.kills}/${p.deaths}/${p.assists}` : dash}</td>
        <td>{finished ? kda(p.kills, p.deaths, p.assists) : dash}</td>
        <td>{finished ? p.creepScore : dash}</td>
        <td>{p.hasDetails ? formatNumber(p.heroDamage) : dash}</td>
        <td>{p.hasDetails ? formatNumber(p.totalDamage) : dash}</td>
        <td>{p.hasDetails ? formatNumber(p.damageTaken) : dash}</td>
      </tr>
      {finished && (
        <tr className="build-row">
          <td colSpan={9}>
            {p.hasDetails ? <Build build={p.build} /> : <span className="faint">No damage or build recorded for this player.</span>}
          </td>
        </tr>
      )}
    </>
  );
}

function Build({ build }: { build: PlayerBuild }) {
  const items = build.items.filter((i) => i);
  const spells = build.spells.map((s, i) => ({ ...s, key: SPELL_KEYS[i] ?? String(i + 1) })).filter((s) => s.id);
  if (items.length === 0 && spells.length === 0) return <span className="faint">Empty build.</span>;
  return (
    <div className="build">
      {items.length > 0 && (
        <span className="build-group">
          <span className="faint">Items</span>
          {items.map((item, i) => <span key={i} className="item-chip">{itemName(item)}</span>)}
        </span>
      )}
      {spells.length > 0 && (
        <span className="build-group">
          <span className="faint">Spells</span>
          {spells.map((s) => (
            <span key={s.key} className="item-chip spell" title={s.rank ? `Rank ${s.rank}` : 'Not learned'}>
              <b>{s.key}</b> {itemName(s.id)}{s.rank > 0 && <span className="rank">{s.rank}</span>}
              {s.mods.filter((mod) => mod).map((mod, i) => <span key={i} className="mod">+ {itemName(mod)}</span>)}
            </span>
          ))}
        </span>
      )}
    </div>
  );
}
