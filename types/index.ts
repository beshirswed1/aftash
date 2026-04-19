// ===== API-Football Response Types =====

export interface ApiResponse<T> {
  get: string;
  parameters: Record<string, string>;
  errors: Record<string, string>;
  results: number;
  paging: { current: number; total: number };
  response: T[];
}

// ===== Team =====
export interface Team {
  id: number;
  name: string;
  logo: string;
  winner?: boolean | null;
}

// ===== League =====
export interface League {
  id: number;
  name: string;
  country: string;
  logo: string;
  flag: string | null;
  season: number;
  round?: string;
}

// ===== Fixture (Match) =====
export interface FixtureInfo {
  id: number;
  referee: string | null;
  timezone: string;
  date: string;
  timestamp: number;
  periods: { first: number | null; second: number | null };
  venue: { id: number | null; name: string | null; city: string | null };
  status: {
    long: string;
    short: string; // "NS" | "1H" | "HT" | "2H" | "FT" | "AET" | "PEN" | etc.
    elapsed: number | null;
  };
}

export interface Goals {
  home: number | null;
  away: number | null;
}

export interface Score {
  halftime: Goals;
  fulltime: Goals;
  extratime: Goals;
  penalty: Goals;
}

export interface Fixture {
  fixture: FixtureInfo;
  league: League;
  teams: { home: Team; away: Team };
  goals: Goals;
  score: Score;
}

// ===== Match Events =====
export interface MatchEvent {
  time: { elapsed: number; extra: number | null };
  team: Team;
  player: { id: number; name: string };
  assist: { id: number | null; name: string | null };
  type: string; // "Goal" | "Card" | "subst" | "Var"
  detail: string;
  comments: string | null;
}

// ===== Match Statistics =====
export interface TeamStatistic {
  team: Team;
  statistics: Array<{
    type: string;
    value: string | number | null;
  }>;
}

// ===== Lineups =====
export interface LineupPlayer {
  id: number;
  name: string;
  number: number;
  pos: string;
  grid: string | null;
}

export interface Lineup {
  team: Team;
  formation: string;
  startXI: Array<{ player: LineupPlayer }>;
  substitutes: Array<{ player: LineupPlayer }>;
  coach: { id: number; name: string; photo: string };
}

// ===== Player Stats (in match) =====
export interface PlayerMatchStat {
  player: {
    id: number;
    name: string;
    photo: string;
  };
  statistics: Array<{
    games: { minutes: number | null; number: number; position: string; rating: string | null; captain: boolean };
    shots: { total: number | null; on: number | null };
    goals: { total: number | null; conceded: number | null; assists: number | null; saves: number | null };
    passes: { total: number | null; key: number | null; accuracy: string | null };
    tackles: { total: number | null; blocks: number | null; interceptions: number | null };
    duels: { total: number | null; won: number | null };
    dribbles: { attempts: number | null; success: number | null; past: number | null };
    fouls: { drawn: number | null; committed: number | null };
    cards: { yellow: number; red: number };
    penalty: { won: number | null; committed: number | null; scored: number | null; missed: number | null; saved: number | null };
  }>;
}

export interface MatchPlayerStats {
  team: Team;
  players: PlayerMatchStat[];
}

// ===== Standings =====
export interface StandingEntry {
  rank: number;
  team: Team;
  points: number;
  goalsDiff: number;
  group: string;
  form: string | null;
  status: string;
  description: string | null;
  all: { played: number; win: number; draw: number; lose: number; goals: { for: number; against: number } };
}

// ===== Player Profile =====
export interface PlayerProfile {
  player: {
    id: number;
    name: string;
    firstname: string;
    lastname: string;
    age: number;
    birth: { date: string; place: string; country: string };
    nationality: string;
    height: string;
    weight: string;
    injured: boolean;
    photo: string;
  };
  statistics: Array<{
    team: Team;
    league: League;
    games: { appearences: number; lineups: number; minutes: number; number: number | null; position: string; rating: string | null; captain: boolean };
    goals: { total: number | null; conceded: number | null; assists: number | null; saves: number | null };
    passes: { total: number | null; key: number | null; accuracy: number | null };
    shots: { total: number | null; on: number | null };
    tackles: { total: number | null; blocks: number | null; interceptions: number | null };
    duels: { total: number | null; won: number | null };
    dribbles: { attempts: number | null; success: number | null };
    fouls: { drawn: number | null; committed: number | null };
    cards: { yellow: number; red: number; yellowred: number };
    penalty: { won: number | null; committed: number | null; scored: number | null; missed: number | null; saved: number | null };
  }>;
}

// ===== H2H =====
export interface H2HFixture extends Fixture {}

// ===== Top Scorers / Assists =====
export interface TopPlayer {
  player: {
    id: number;
    name: string;
    firstname: string;
    lastname: string;
    age: number;
    nationality: string;
    height: string;
    weight: string;
    photo: string;
  };
  statistics: Array<{
    team: Team;
    league: League;
    games: { appearences: number; lineups: number; minutes: number; position: string; rating: string | null };
    goals: { total: number | null; assists: number | null };
    shots: { total: number | null; on: number | null };
    passes: { total: number | null; key: number | null; accuracy: number | null };
    dribbles: { attempts: number | null; success: number | null };
  }>;
}

// ===== Live Stream =====
export interface StreamLink {
  url: string;
}

// ===== UI State =====
export interface UIState {
  theme: 'dark';
  sidebarOpen: boolean;
}

// ===== Cache Entry =====
export interface CacheEntry<T> {
  data: T;
  timestamp: number;
}
