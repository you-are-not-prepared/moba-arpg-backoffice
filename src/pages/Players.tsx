import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { IconSearch } from '@tabler/icons-react';
import { useApi } from '../api';
import { Card, Loader } from '../components/common';
import { formatDate, formatNumber, timeAgo } from '../format';
import type { AdminPlayerRow, PageResponse } from '../types';

const PAGE_SIZE = 25;

export function Players() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  // Wait until typing pauses before searching.
  useEffect(() => {
    const timer = setTimeout(() => { setQuery(search.trim()); setPage(1); }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const params = new URLSearchParams({ sort, page: String(page), pageSize: String(PAGE_SIZE) });
  if (query) params.set('search', query);
  const players = useApi<PageResponse<AdminPlayerRow>>(`/admin/players?${params}`);
  const data = players.data;
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <>
      <div className="page-head">
        <h1>Players</h1>
        <div className="row">
          <div className="row" style={{ position: 'relative' }}>
            <IconSearch size={16} aria-hidden style={{ position: 'absolute', left: 10, color: 'var(--text-faint)' }} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search username or email"
              aria-label="Search players" style={{ paddingLeft: 32, width: 240 }} />
          </div>
          <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} aria-label="Sort players">
            <option value="newest">Newest first</option>
            <option value="lastLogin">Last login</option>
            <option value="username">Username</option>
          </select>
        </div>
      </div>

      <Card>
        <Loader loading={players.loading && !data} error={players.error} onRetry={players.reload} />
        {data && data.items.length === 0 && (
          <div className="empty">{query ? `No players match "${query}".` : 'No players yet.'}</div>
        )}
        {data && data.items.length > 0 && (
          <>
            <table>
              <thead>
                <tr><th>Username</th><th>Email</th><th>Level</th><th>MMR</th><th>Matches</th><th>Joined</th><th>Last login</th></tr>
              </thead>
              <tbody>
                {data.items.map((p) => (
                  <tr key={p.accountId} className="clickable" onClick={() => navigate(`/players/${p.accountId}`)}>
                    <td>
                      <span className="row">
                        <strong>{p.username}</strong>
                        {p.isAdmin && <span className="badge gold">Admin</span>}
                      </span>
                    </td>
                    <td className="muted">{p.email}</td>
                    <td>{p.level}</td>
                    <td>{formatNumber(p.mmr)}</td>
                    <td>{formatNumber(p.matches)}</td>
                    <td className="muted">{formatDate(p.createdAt)}</td>
                    <td className="muted">{timeAgo(p.lastLoginAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="pager">
              <span>{formatNumber(data.total)} player{data.total === 1 ? '' : 's'} · page {data.page} of {pages}</span>
              <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
              <button type="button" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
            </div>
          </>
        )}
      </Card>
    </>
  );
}
