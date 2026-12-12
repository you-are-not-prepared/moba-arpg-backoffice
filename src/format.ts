// Display helpers. Dates come from the API in UTC and are shown in the viewer's local time.

const numberFormat = new Intl.NumberFormat();
const dateFormat = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

export const formatNumber = (n: number): string => numberFormat.format(n);

export const formatDate = (iso: string): string => dateFormat.format(new Date(iso));

// 1500 -> "25m 0s", 52 -> "52s".
export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

// 412 -> "6:52" (a moment in a match).
export function formatClock(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}

// Map objective ids from the game: "juggernaut" -> "Juggernaut", "shrine_ember" -> "Ember Shrine",
// "shard_might" -> "Might Shard".
export function objectiveName(id: string): string {
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  const parts = id.split('_');
  return parts.length === 2 ? `${cap(parts[1])} ${cap(parts[0])}` : cap(id);
}

// "just now", "5 min ago", "3 hours ago", "Yesterday", "4 days ago", then a date.
export function timeAgo(iso: string | null): string {
  if (!iso) return 'Never';
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours === 1 ? '1 hour ago' : `${hours} hours ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return formatDate(iso);
}

export const formatPercent = (ratio: number): string => `${Math.round(ratio * 100)}%`;

// (kills + assists) / deaths, with deaths counted as at least 1.
export const kda = (kills: number, deaths: number, assists: number): string =>
  ((kills + assists) / Math.max(1, deaths)).toFixed(1);

// "thessa" -> "Thessa"; ids with underscores become words.
export const heroName = (id: string): string =>
  id.split('_').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

export const initials = (name: string): string => name.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase() || '?';

// "IronBlade" -> "Iron Blade", "Spell_Fireball" -> "Fireball", "Mod_Volley" -> "Volley".
export const itemName = (id: string): string =>
  id.replace(/^(Spell|Mod|Item)_/, '').replace(/_/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2');

export const formatDateTime = (iso: string): string =>
  new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
