import axios from 'axios';
import { ALL_ALLOWED_IDS } from '../utils/constants';
import type { Fixture } from '../types';

// ===== CLIENT-SIDE CACHE =====
const cache = new Map<string, { data: any; expiry: number }>();

function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiry) {
    cache.delete(key);
    return null;
  }
  return entry.data as T;
}

function setCache(key: string, data: any, ttlMinutes: number = 5): void {
  cache.set(key, {
    data,
    expiry: Date.now() + ttlMinutes * 60 * 1000,
  });
}

// ===== DATE HELPERS =====
function getTodayDate(): string {
  return new Date().toISOString().split('T')[0];
}

function getTomorrowDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().split('T')[0];
}

function getYesterdayDate(): string {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  return date.toISOString().split('T')[0];
}

// ===== API CLIENT (via server-side proxy) =====
// All calls go through /api/football which caches on the server side.
// This means the actual API-Football calls are shared across ALL browser sessions.

async function apiCall(endpoint: string, params: Record<string, string> = {}): Promise<any> {
  const searchParams = new URLSearchParams({ endpoint, ...params });
  try {
    const res = await axios.get(`/api/football?${searchParams.toString()}`);
    
    // Check for quota errors returned by our proxy
    if (res.data?._quotaError) {
      throw new Error(res.data._errorMessage || 'تم بلوغ الحد الأقصى للطلبات');
    }
    if (res.data?.error) {
      throw new Error(res.data.error);
    }
    
    return res.data;
  } catch (error: any) {
    // axios throws on non-2xx status codes, extract the message from response body
    if (error.response?.data?._errorMessage) {
      throw new Error(error.response.data._errorMessage);
    }
    if (error.response?.data?.error) {
      throw new Error(error.response.data.error);
    }
    throw new Error(error.message || 'فشل في الاتصال بالسيرفر');
  }
}

// ===== HELPERS =====

/** Filter fixtures to only allowed leagues */
function filterAllowed(fixtures: Fixture[]): Fixture[] {
  return fixtures.filter((f) => ALL_ALLOWED_IDS.includes(f.league.id));
}

// ===== FIXTURES =====

export const fetchTodaysMatches = async () => {
  const date = getTodayDate();
  const key = `fixtures_today_${date}`;
  const cached = getCached<any>(key);
  if (cached) return cached;

  const data = await apiCall('/fixtures', { date });
  const filtered = { ...data, response: filterAllowed(data.response || []) };
  setCache(key, filtered, 5);
  return filtered;
};

export const fetchTomorrowsMatches = async () => {
  const date = getTomorrowDate();
  const key = `fixtures_tomorrow_${date}`;
  const cached = getCached<any>(key);
  if (cached) return cached;

  const data = await apiCall('/fixtures', { date });
  const filtered = { ...data, response: filterAllowed(data.response || []) };
  setCache(key, filtered, 30);
  return filtered;
};

export const fetchYesterdaysMatches = async () => {
  const date = getYesterdayDate();
  const key = `fixtures_yesterday_${date}`;
  const cached = getCached<any>(key);
  if (cached) return cached;

  const data = await apiCall('/fixtures', { date });
  const filtered = { ...data, response: filterAllowed(data.response || []) };
  setCache(key, filtered, 60);
  return filtered;
};

export const fetchLiveMatches = async () => {
  const key = 'fixtures_live';
  const cached = getCached<any>(key);
  if (cached) return cached;

  const data = await apiCall('/fixtures', { live: 'all' });
  const filtered = { ...data, response: filterAllowed(data.response || []) };
  setCache(key, filtered, 1);
  return filtered;
};

export const fetchFixtureById = async (id: number) => {
  const key = `fixture_${id}`;
  const cached = getCached<any>(key);
  if (cached) return cached;

  const data = await apiCall('/fixtures', { id: String(id) });
  setCache(key, data, 2);
  return data;
};

// ===== MATCH DETAILS =====

export const fetchMatchEvents = async (fixtureId: number) => {
  const key = `events_${fixtureId}`;
  const cached = getCached<any>(key);
  if (cached) return cached;

  const data = await apiCall('/fixtures/events', { fixture: String(fixtureId) });
  setCache(key, data, 1);
  return data;
};

export const fetchMatchStats = async (fixtureId: number) => {
  const key = `stats_${fixtureId}`;
  const cached = getCached<any>(key);
  if (cached) return cached;

  const data = await apiCall('/fixtures/statistics', { fixture: String(fixtureId) });
  setCache(key, data, 2);
  return data;
};

export const fetchMatchLineups = async (fixtureId: number) => {
  const key = `lineups_${fixtureId}`;
  const cached = getCached<any>(key);
  if (cached) return cached;

  const data = await apiCall('/fixtures/lineups', { fixture: String(fixtureId) });
  setCache(key, data, 10);
  return data;
};

export const fetchMatchPlayers = async (fixtureId: number) => {
  const key = `players_match_${fixtureId}`;
  const cached = getCached<any>(key);
  if (cached) return cached;

  const data = await apiCall('/fixtures/players', { fixture: String(fixtureId) });
  setCache(key, data, 2);
  return data;
};

export const fetchH2H = async (t1: number, t2: number) => {
  const key = `h2h_${t1}_${t2}`;
  const cached = getCached<any>(key);
  if (cached) return cached;

  const data = await apiCall('/fixtures/headtohead', { h2h: `${t1}-${t2}`, last: '5' });
  setCache(key, data, 30);
  return data;
};

// ===== STANDINGS =====

export const fetchStandings = async (leagueId: number, season: number) => {
  const key = `standings_${leagueId}_${season}`;
  const cached = getCached<any>(key);
  if (cached) return cached;

  const data = await apiCall('/standings', { league: String(leagueId), season: String(season) });
  setCache(key, data, 60);
  return data;
};

// ===== LEAGUE FIXTURES =====

export const fetchLeagueFixtures = async (leagueId: number, season: number) => {
  const key = `league_fixtures_${leagueId}_${season}`;
  const cached = getCached<any>(key);
  if (cached) return cached;

  const data = await apiCall('/fixtures', { league: String(leagueId), season: String(season), next: '10' });
  setCache(key, data, 15);
  return data;
};

// ===== PLAYERS =====

export const fetchPlayerProfile = async (playerId: number, season: number) => {
  const key = `player_${playerId}_${season}`;
  const cached = getCached<any>(key);
  if (cached) return cached;

  const data = await apiCall('/players', { id: String(playerId), season: String(season) });
  setCache(key, data, 60);
  return data;
};

export const fetchTopScorers = async (leagueId: number, season: number) => {
  const key = `topscorers_${leagueId}_${season}`;
  const cached = getCached<any>(key);
  if (cached) return cached;

  const data = await apiCall('/players/topscorers', { league: String(leagueId), season: String(season) });
  setCache(key, data, 60);
  return data;
};

export const fetchTopAssists = async (leagueId: number, season: number) => {
  const key = `topassists_${leagueId}_${season}`;
  const cached = getCached<any>(key);
  if (cached) return cached;

  const data = await apiCall('/players/topassists', { league: String(leagueId), season: String(season) });
  setCache(key, data, 60);
  return data;
};

// ===== TEAM INFO =====

export const fetchTeamInfo = async (teamId: number) => {
  const key = `teaminfo_${teamId}`;
  const cached = getCached<any>(key);
  if (cached) return cached;

  const data = await apiCall('/teams', { id: String(teamId) });
  setCache(key, data, 60 * 24);
  return data;
};

export const fetchTeamSquad = async (teamId: number) => {
  const key = `squad_${teamId}`;
  const cached = getCached<any>(key);
  if (cached) return cached;

  const data = await apiCall('/players/squads', { team: String(teamId) });
  setCache(key, data, 120);
  return data;
};

export const fetchTeamStats = async (teamId: number, leagueId: number, season: number) => {
  const key = `teamstats_${teamId}_${leagueId}_${season}`;
  const cached = getCached<any>(key);
  if (cached) return cached;

  const data = await apiCall('/teams/statistics', { team: String(teamId), league: String(leagueId), season: String(season) });
  setCache(key, data, 60);
  return data;
};

export const fetchCoach = async (teamId: number) => {
  const key = `coach_${teamId}`;
  const cached = getCached<any>(key);
  if (cached) return cached;

  const data = await apiCall('/coachs', { team: String(teamId) });
  setCache(key, data, 60 * 24);
  return data;
};

export const fetchPlayerTrophies = async (playerId: number) => {
  const key = `ptrophies_${playerId}`;
  const cached = getCached<any>(key);
  if (cached) return cached;

  const data = await apiCall('/trophies', { player: String(playerId) });
  setCache(key, data, 60 * 24);
  return data;
};

export const fetchTeamTrophies = async (teamId: number) => {
  const key = `ttrophies_${teamId}`;
  const cached = getCached<any>(key);
  if (cached) return cached;

  const data = await apiCall('/trophies', { team: String(teamId) });
  setCache(key, data, 60 * 24);
  return data;
};

// Fetch team fixtures — NO league filtering here so we see ALL competitions
export const fetchTeamFixtures = async (teamId: number) => {
  const key = `fixtures_team_${teamId}`;
  const cached = getCached<any>(key);
  if (cached) return cached;

  // Fetch last 5 and next 5 - show ALL competitions (no filterAllowed)
  const [resLast, resNext] = await Promise.all([
    apiCall('/fixtures', { team: String(teamId), last: '5' }),
    apiCall('/fixtures', { team: String(teamId), next: '5' }),
  ]);

  const combined = [...(resLast.response || []), ...(resNext.response || [])].sort(
    (a: any, b: any) => new Date(a.fixture.date).getTime() - new Date(b.fixture.date).getTime()
  );

  // No filtering - show all competitions (Champions League, Copa del Rey, etc.)
  const result = { response: combined };
  setCache(key, result, 15);
  return result;
};
