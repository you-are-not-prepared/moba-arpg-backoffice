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

// Final build. Item ids are the game's asset names ("IronBlade", "Spell_Fireball", "Mod_Volley"); "" = empty slot.
export interface SpellBuild {
  id: string;
  mods: string[];
  rank: number;
}

export interface PlayerBuild {
  items: string[];
  spells: SpellBuild[];
}

// `hasDetails` is false for matches recorded before damage and builds were tracked.
export interface AdminMatchPlayer {
  slot: number;
  team: string;
  heroId: string;
  isBot: boolean;
  accountId: string | null;
  username: string | null;
  level: number;
  kills: number;
  deaths: number;
  assists: number;
  creepScore: number;
  hasDetails: boolean;
  heroDamage: number;
  totalDamage: number;
  damageTaken: number;
  build: PlayerBuild;
}

export interface AdminMatchDetail {
  matchId: string;
  mode: string;
  mapLayout: string;
  source: MatchSource;
  startedAt: string;
  endedAt: string | null;
  durationSeconds: number;
  winnerTeam: string;
  cheatsUsed: boolean;
  createdById: string | null;
  createdBy: string | null;
  players: AdminMatchPlayer[];
  // Map objectives taken, in order. Empty for matches recorded before objectives were; missing from a backend
  // without them.
  objectives?: ObjectiveTake[];
}

// `objective` is the game's id ("juggernaut", "shrine_ember", "shard_might"); `slot` the hero who took it, -1 for
// the whole team (a shrine, or a monster finished off by a creep or tower).
export interface ObjectiveTake {
  objective: string;
  team: string;
  slot: number;
  atSeconds: number;
}

// GET /admin/builds: final builds of players (not bots) in finished matches without cheats.
export interface BuildPartStats {
  id: string;
  builds: number;
  wins: number;
  pickRate: number;
  winRate: number;
}

export interface SpellRankStats {
  rank: number;
  builds: number;
  wins: number;
  winRate: number;
}

export interface SpellStats extends BuildPartStats {
  avgRank: number;
  ranks: SpellRankStats[];
}

export interface ModSpellStats {
  spellId: string;
  builds: number;
  wins: number;
  winRate: number;
}

export interface ModStats extends BuildPartStats {
  spells: ModSpellStats[];
}

export interface AdminBuilds {
  days: number | null;
  hero: string | null;
  builds: number;
  withoutBuild: number;
  items: BuildPartStats[];
  spells: SpellStats[];
  mods: ModStats[];
}
