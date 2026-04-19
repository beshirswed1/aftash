import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  fetchLiveMatches,
  fetchTodaysMatches,
  fetchTomorrowsMatches,
  fetchYesterdaysMatches,
  fetchFixtureById,
  fetchMatchEvents,
  fetchMatchStats,
  fetchMatchLineups,
  fetchMatchPlayers,
  fetchH2H,
} from '../../services/apiFootball';
import type { Fixture, MatchEvent, TeamStatistic, Lineup, MatchPlayerStats } from '../../types';

interface MatchesState {
  liveMatches: Fixture[];
  todaysMatches: Fixture[];
  tomorrowsMatches: Fixture[];
  yesterdaysMatches: Fixture[];
  selectedMatch: {
    details: Fixture | null;
    events: MatchEvent[];
    stats: TeamStatistic[];
    lineups: Lineup[];
    players: MatchPlayerStats[];
    h2h: Fixture[];
  };
  loadingLive: boolean;
  loadingToday: boolean;
  loadingTomorrow: boolean;
  loadingYesterday: boolean;
  loadingDetails: boolean;
  error: string | null;
}

const initialState: MatchesState = {
  liveMatches: [],
  todaysMatches: [],
  tomorrowsMatches: [],
  yesterdaysMatches: [],
  selectedMatch: {
    details: null,
    events: [],
    stats: [],
    lineups: [],
    players: [],
    h2h: [],
  },
  loadingLive: false,
  loadingToday: false,
  loadingTomorrow: false,
  loadingYesterday: false,
  loadingDetails: false,
  error: null,
};

export const getLiveMatches = createAsyncThunk('matches/getLive', async (_, { rejectWithValue }) => {
  try {
    const data = await fetchLiveMatches();
    return data.response || [];
  } catch (error: any) {
    return rejectWithValue(error.message || 'فشل في تحميل المباريات المباشرة');
  }
});

export const getTodaysMatches = createAsyncThunk('matches/getToday', async (_, { rejectWithValue }) => {
  try {
    const data = await fetchTodaysMatches();
    return data.response || [];
  } catch (error: any) {
    return rejectWithValue(error.message || 'فشل في تحميل مباريات اليوم');
  }
});

export const getTomorrowsMatches = createAsyncThunk('matches/getTomorrow', async (_, { rejectWithValue }) => {
  try {
    const data = await fetchTomorrowsMatches();
    return data.response || [];
  } catch (error: any) {
    return rejectWithValue(error.message || 'فشل في تحميل مباريات الغد');
  }
});

export const getYesterdaysMatches = createAsyncThunk('matches/getYesterday', async (_, { rejectWithValue }) => {
  try {
    const data = await fetchYesterdaysMatches();
    return data.response || [];
  } catch (error: any) {
    return rejectWithValue(error.message || 'فشل في تحميل نتائج الأمس');
  }
});

export const getMatchDetails = createAsyncThunk(
  'matches/getDetails',
  async (fixtureId: number, { rejectWithValue }) => {
    try {
      const [fixtureData, eventsData, statsData, lineupsData, playersData] = await Promise.allSettled([
        fetchFixtureById(fixtureId),
        fetchMatchEvents(fixtureId),
        fetchMatchStats(fixtureId),
        fetchMatchLineups(fixtureId),
        fetchMatchPlayers(fixtureId),
      ]);

      return {
        fixture: fixtureData.status === 'fulfilled' ? fixtureData.value.response?.[0] || null : null,
        events: eventsData.status === 'fulfilled' ? eventsData.value.response || [] : [],
        stats: statsData.status === 'fulfilled' ? statsData.value.response || [] : [],
        lineups: lineupsData.status === 'fulfilled' ? lineupsData.value.response || [] : [],
        players: playersData.status === 'fulfilled' ? playersData.value.response || [] : [],
      };
    } catch (error: any) {
      return rejectWithValue(error.message || 'فشل في تحميل تفاصيل المباراة');
    }
  }
);

export const getH2H = createAsyncThunk(
  'matches/getH2H',
  async ({ teamOneId, teamTwoId }: { teamOneId: number; teamTwoId: number }, { rejectWithValue }) => {
    try {
      const data = await fetchH2H(teamOneId, teamTwoId);
      return data.response || [];
    } catch (error: any) {
      return rejectWithValue(error.message || 'فشل في تحميل المواجهات المباشرة');
    }
  }
);

const matchesSlice = createSlice({
  name: 'matches',
  initialState,
  reducers: {
    clearMatchDetails: (state) => {
      state.selectedMatch = {
        details: null,
        events: [],
        stats: [],
        lineups: [],
        players: [],
        h2h: [],
      };
    },
  },
  extraReducers: (builder) => {
    builder
      // Live
      .addCase(getLiveMatches.pending, (state) => { state.loadingLive = true; state.error = null; })
      .addCase(getLiveMatches.fulfilled, (state, action) => { state.loadingLive = false; state.liveMatches = action.payload; })
      .addCase(getLiveMatches.rejected, (state, action) => { state.loadingLive = false; state.error = action.payload as string; })
      // Today
      .addCase(getTodaysMatches.pending, (state) => { state.loadingToday = true; state.error = null; })
      .addCase(getTodaysMatches.fulfilled, (state, action) => { state.loadingToday = false; state.todaysMatches = action.payload; })
      .addCase(getTodaysMatches.rejected, (state, action) => { state.loadingToday = false; state.error = action.payload as string; })
      // Tomorrow
      .addCase(getTomorrowsMatches.pending, (state) => { state.loadingTomorrow = true; state.error = null; })
      .addCase(getTomorrowsMatches.fulfilled, (state, action) => { state.loadingTomorrow = false; state.tomorrowsMatches = action.payload; })
      .addCase(getTomorrowsMatches.rejected, (state, action) => { state.loadingTomorrow = false; state.error = action.payload as string; })
      // Yesterday
      .addCase(getYesterdaysMatches.pending, (state) => { state.loadingYesterday = true; state.error = null; })
      .addCase(getYesterdaysMatches.fulfilled, (state, action) => { state.loadingYesterday = false; state.yesterdaysMatches = action.payload; })
      .addCase(getYesterdaysMatches.rejected, (state, action) => { state.loadingYesterday = false; state.error = action.payload as string; })
      // Match Details
      .addCase(getMatchDetails.pending, (state) => { state.loadingDetails = true; state.error = null; })
      .addCase(getMatchDetails.fulfilled, (state, action) => {
        state.loadingDetails = false;
        state.selectedMatch.details = action.payload.fixture;
        state.selectedMatch.events = action.payload.events;
        state.selectedMatch.stats = action.payload.stats;
        state.selectedMatch.lineups = action.payload.lineups;
        state.selectedMatch.players = action.payload.players;
      })
      .addCase(getMatchDetails.rejected, (state, action) => { state.loadingDetails = false; state.error = action.payload as string; })
      // H2H
      .addCase(getH2H.fulfilled, (state, action) => { state.selectedMatch.h2h = action.payload; });
  },
});

export const { clearMatchDetails } = matchesSlice.actions;
export default matchesSlice.reducer;
