import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  fetchTeamInfo, fetchTeamSquad, fetchTeamStats, fetchCoach, fetchTeamTrophies, fetchTeamFixtures
} from '../../services/apiFootball';

interface TeamState {
  info: any | null;
  squad: any[];
  stats: any | null;
  coach: any | null;
  trophies: any[];
  fixtures: any[];
  loading: boolean;
  error: string | null;
}

const initialState: TeamState = {
  info: null,
  squad: [],
  stats: null,
  coach: null,
  trophies: [],
  fixtures: [],
  loading: false,
  error: null,
};

export const getTeamDetails = createAsyncThunk(
  'team/getDetails',
  async ({ teamId, leagueId, season }: { teamId: number; leagueId?: number; season?: number }, { rejectWithValue }) => {
    try {
      const [infoRes, squadRes, coachRes, trophiesRes, fixturesRes] = await Promise.allSettled([
        fetchTeamInfo(teamId),
        fetchTeamSquad(teamId),
        fetchCoach(teamId),
        fetchTeamTrophies(teamId),
        fetchTeamFixtures(teamId),
      ]);

      let statsRes = null;
      if (leagueId && season) {
        try { statsRes = await fetchTeamStats(teamId, leagueId, season); } catch {}
      }

      return {
        info: infoRes.status === 'fulfilled' ? infoRes.value.response?.[0] || null : null,
        squad: squadRes.status === 'fulfilled' ? squadRes.value.response?.[0]?.players || [] : [],
        coach: coachRes.status === 'fulfilled' ? coachRes.value.response?.[0] || null : null,
        trophies: trophiesRes.status === 'fulfilled' ? trophiesRes.value.response || [] : [],
        fixtures: fixturesRes.status === 'fulfilled' ? fixturesRes.value.response || [] : [],
        stats: statsRes?.response || null,
      };
    } catch (error: any) {
      return rejectWithValue(error.message || 'فشل في تحميل بيانات النادي');
    }
  }
);

const teamSlice = createSlice({
  name: 'team',
  initialState,
  reducers: {
    clearTeam: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(getTeamDetails.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(getTeamDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.info = action.payload.info;
        state.squad = action.payload.squad;
        state.coach = action.payload.coach;
        state.trophies = action.payload.trophies;
        state.fixtures = action.payload.fixtures;
        state.stats = action.payload.stats;
      })
      .addCase(getTeamDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearTeam } = teamSlice.actions;
export default teamSlice.reducer;
