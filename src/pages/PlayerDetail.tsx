import { Link, useNavigate, useParams } from 'react-router';
import { IconChevronRight } from '@tabler/icons-react';
import { useApi } from '../api';
import { Card, CheatsBadge, Loader, ResultBadge, SourceBadge, Tile } from '../components/common';
import { formatDate, formatNumber, formatPercent, heroName, initials, kda, timeAgo } from '../format';
import type { AdminPlayerDetail } from '../types';

export function PlayerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const player = useApi<AdminPlayerDetail>(id ? `/admin/players/${id}` : null);
  const p = player.data;

  return (
    <>
      <div className="crumbs">
        <Link to="/players">Players</Link>
        <IconChevronRight size={14} aria-hidden />
        <span style={{ color: 'var(--text)' }}>{p?.username ?? '…'}</span>
      </div>

      <Loader loading={player.loading && !p} error={player.error} onRetry={player.reload} />
      {p && (
        <>
          <section className="card row" style={{ gap: 14 }}>
            <div className="avatar" aria-hidden>{initials(p.username)}</div>
            <div className="spacer">
              <h1 className="row">{p.username}{p.isAdmin && <span className="badge gold">Admin</span>}</h1>
              <div className="muted">{p.email}</div>
              <div className="muted">Joined {formatDate(p.createdAt)} · Last login {timeAgo(p.lastLoginAt)}</div>
            </div>
            <span className="badge gold" style={{ fontSize: 13, padding: '4px 10px' }}>Level {p.level}</span>
            <span className="badge purple" style={{ fontSize: 13, padding: '4px 10px' }}>MMR {formatNumber(p.mmr)}</span>
          </section>

          <div className="tiles">
            <Tile label="Matches" value={formatNumber(p.stats.matches)}
              note={p.stats.cheatMatches ? `+${p.stats.cheatMatches} with cheats (not counted)` : 'without cheats'} />
            <Tile label="Win rate" value={p.stats.matches ? formatPercent(p.stats.wins / p.stats.matches) : '–'}
              note={`${p.stats.wins} W · ${p.stats.losses} L`} />
            <Tile label="KDA" value={p.stats.matches ? kda(p.stats.kills, p.stats.deaths, p.stats.assists) : '–'}
              note={`${p.stats.kills} / ${p.stats.deaths} / ${p.stats.assists}`} />
            <Tile label="Sessions" value={`${p.sessions.length} active`}
              note={p.sessions[0] ? `latest ${timeAgo(p.sessions[0].createdAt)}` : 'not logged in anywhere'} />
          </div>

          <div className="grid-2 narrow-first">
            <Card title="Most played">
              {p.heroes.length === 0 && <div className="empty">No matches without cheats yet.</div>}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {p.heroes.slice(0, 8).map((h) => (
                  <div key={h.heroId} className="row">
                    <span>{heroName(h.heroId)}</span>
                    <span className="spacer" />
                    <span className="muted">{h.matches} · {formatPercent(h.wins / h.matches)}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card title="Match history" action={<Link to={`/matches?accountId=${p.accountId}&status=all`}>All matches</Link>}>
              {p.recentMatches.length === 0 && <div className="empty">No finished matches yet.</div>}
              {p.recentMatches.length > 0 && (
                <table>
                  <thead>
                    <tr><th>Result</th><th>Hero</th><th>K/D/A</th><th>CS</th><th>Source</th><th>When</th></tr>
                  </thead>
                  <tbody>
                    {p.recentMatches.map((m) => (
                      <tr key={m.matchId} className="clickable" onClick={() => navigate(`/matches/${m.matchId}`)}>
                        <td><ResultBadge won={m.won} /></td>
                        <td>{heroName(m.heroId)} <span className="muted">· {m.mode}</span></td>
                        <td>{m.kills}/{m.deaths}/{m.assists}</td>
                        <td>{m.creepScore}</td>
                        <td className="row"><SourceBadge source={m.source} />{m.cheatsUsed && <CheatsBadge />}</td>
                        <td className="muted">{timeAgo(m.startedAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              {p.recentMatches.length > 0 && (
                <div className="faint" style={{ fontSize: 12, marginTop: 8 }}>The last {p.recentMatches.length} finished matches.</div>
              )}
            </Card>
          </div>
        </>
      )}
    </>
  );
}
