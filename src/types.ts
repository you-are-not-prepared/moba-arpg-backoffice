// Shapes of the backend's JSON (camelCase). Mirrors src/Moba.Api/Auth/Contracts.cs and Admin/AdminContracts.cs in
// you-are-not-prepared/moba-arpg-backend; update both together.

export interface ApiError {
  error: string;
  message: string;
}

export interface Profile {
  accountId: string;
  email: string;
  username: string;
  level: number;
  xp: number;
  mmr: number;
  isAdmin: boolean;
}

export interface AuthResponse {
  token: string;
  expiresAt: string;
  profile: Profile;
}

export interface PageResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface MatchesPerDay {
  day: string;
  pvE: number;
  pvP: number;
}

export interface AdminOverview {
  days: number;
  players: number;
  newPlayers: number;
  activePlayers: number;
  matches: number;
  matchesInRange: number;
  cheatMatchesInRange: number;
  averageDurationSeconds: number;
  matchesPerDay: MatchesPerDay[];
}

export interface AdminPlayerRow {
  accountId: string;
  username: string;
  email: string;
  level: number;
  mmr: number;
  isAdmin: boolean;
  createdAt: string;
  lastLoginAt: string | null;
  matches: number;
}

export interface HeroStats {
  heroId: string;
  matches: number;
  wins: number;
}

export interface AdminPlayerStats {
  matches: number;
  wins: number;
  losses: number;
  kills: number;
  deaths: number;
  assists: number;
  creepScore: number;
  cheatMatches: number;
}

export interface AdminSession {
  sessionId: string;
  createdAt: string;
  expiresAt: string;
}

export type MatchSource = 'server' | 'client';

export interface AdminPlayerMatch {
  matchId: string;
  mode: string;
  mapLayout: string;
  source: MatchSource;
  startedAt: string;
  durationSeconds: number;
  won: boolean;
  cheatsUsed: boolean;
  heroId: string;
  level: number;
  kills: number;
  deaths: number;
  assists: number;
  creepScore: number;
}

export interface AdminPlayerDetail {
  accountId: string;
  username: string;
  email: string;
  isAdmin: boolean;
  createdAt: string;
  lastLoginAt: string | null;
  level: number;
  xp: number;
  mmr: number;
  stats: AdminPlayerStats;
  heroes: HeroStats[];
  sessions: AdminSession[];
  recentMatches: AdminPlayerMatch[];
}

export interface AdminMatchRowPlayer {
  slot: number;
  team: string;
  heroId: string;
  isBot: boolean;
  accountId: string | null;
  username: string | null;
}

export interface AdminMatchRow {
  matchId: string;
  mode: string;
  mapLayout: string;
  source: MatchSource;
  startedAt: string;
  finished: boolean;
  durationSeconds: number;
  winnerTeam: string;
  cheatsUsed: boolean;
  bots: number;
  players: AdminMatchRowPlayer[];
}

export interface AdminHeroStats {
  heroId: string;
  picks: number;
  wins: number;
  winRate: number;
  avgKills: number;
  avgDeaths: number;
  avgAssists: number;
  avgCreepScore: number;
  avgHeroDamage: number;
}

export interface AdminHeroes {
  days: number | null;
  matches: number;
  heroes: AdminHeroStats[];
}
