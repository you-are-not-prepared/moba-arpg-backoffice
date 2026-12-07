import type { ReactNode } from 'react';
import type { ApiFailure } from '../api';

export function Tile({ label, value, note }: { label: string; value: ReactNode; note?: ReactNode }) {
  return (
    <div className="tile">
      <div className="tile-label">{label}</div>
      <div className="tile-value">{value}</div>
      {note !== undefined && <div className="tile-note">{note}</div>}
    </div>
  );
}

export function Card({ title, action, children }: { title?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="card">
      {(title || action) && (
        <div className="row" style={{ marginBottom: 12 }}>
          {title && <h2 style={{ margin: 0 }}>{title}</h2>}
          <span className="spacer" />
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

// Loading, error and empty states for anything fetched with useApi.
export function Loader({ loading, error, onRetry }: { loading: boolean; error: ApiFailure | null; onRetry?: () => void }) {
  if (error) {
    return (
      <div className="error-box row">
        <span>{error.message}</span>
        <span className="spacer" />
        {onRetry && <button type="button" onClick={onRetry}>Try again</button>}
      </div>
    );
  }
  return loading ? <div className="empty">Loading…</div> : null;
}

export function ResultBadge({ won }: { won: boolean }) {
  return won ? <span className="badge gold">W</span> : <span className="badge purple">L</span>;
}

export function SourceBadge({ source }: { source: string }) {
  return <span className="badge purple">{source === 'server' ? 'Server' : 'Client'}</span>;
}

export function CheatsBadge() {
  return <span className="badge solid-gold" title="The in-game cheat menu was used">Cheats</span>;
}
