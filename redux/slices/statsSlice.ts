import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchStandings, fetchTopScorers, fetchTopAssists } from '../../services/apiFootball';
import type { StandingEntry, TopPlayer } from '../../types';

interface StatsState {
  standings: StandingEntry[];
  topScorers: TopPlayer[];
  topAssists: TopPlayer[];
  loadingStandings: boolean;
  loadingScorers: boolean;
  loadingAssists: boolean;
  error: string | null;
}

const initialState: StatsState = {
  standings: [],
  topScorers: [],
  topAssists: [],
  loadingStandings: false,
  loadingScorers: false,
  loadingAssists: false,
  error: null,
};

export const getStandings = createAsyncThunk(
  'stats/getStandings',
  async ({ leagueId, season }: { leagueId: number; season: number }, { rejectWithValue }) => {
    try {
      const data = await fetchStandings(leagueId, season);
      return data.response?.[0]?.league?.standings?.[0] || [];
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const getTopScorers = createAsyncThunk(
  'stats/getTopScorers',
  async ({ leagueId, season }: { leagueId: number; season: number }, { rejectWithValue }) => {
    try {
      const data = await fetchTopScorers(leagueId, season);
      return data.response || [];
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const getTopAssists = createAsyncThunk(
  'stats/getTopAssists',
  async ({ leagueId, season }: { leagueId: number; season: number }, { rejectWithValue }) => {
    try {
      const data = await fetchTopAssists(leagueId, season);
      return data.response || [];
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

const statsSlice = createSlice({
  name: 'stats',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getStandings.pending, (state) => { state.loadingStandings = true; })
      .addCase(getStandings.fulfilled, (state, action) => { state.loadingStandings = false; state.standings = action.payload; })
      .addCase(getStandings.rejected, (state, action) => { state.loadingStandings = false; state.error = action.payload as string; })
      .addCase(getTopScorers.pending, (state) => { state.loadingScorers = true; })
      .addCase(getTopScorers.fulfilled, (state, action) => { state.loadingScorers = false; state.topScorers = action.payload; })
      .addCase(getTopScorers.rejected, (state, action) => { state.loadingScorers = false; state.error = action.payload as string; })
      .addCase(getTopAssists.pending, (state) => { state.loadingAssists = true; })
      .addCase(getTopAssists.fulfilled, (state, action) => { state.loadingAssists = false; state.topAssists = action.payload; })
      .addCase(getTopAssists.rejected, (state, action) => { state.loadingAssists = false; state.error = action.payload as string; });
  },
});

export default statsSlice.reducer;
