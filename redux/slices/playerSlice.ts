import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchPlayerProfile, fetchPlayerTrophies } from '../../services/apiFootball';

interface PlayerState {
  profile: any | null;
  trophies: any[];
  loading: boolean;
  error: string | null;
}

const initialState: PlayerState = {
  profile: null,
  trophies: [],
  loading: false,
  error: null,
};

export const getPlayerDetails = createAsyncThunk(
  'player/getDetails',
  async ({ playerId, season }: { playerId: number; season: number }, { rejectWithValue }) => {
    try {
      const [profileRes, trophiesRes] = await Promise.allSettled([
        fetchPlayerProfile(playerId, season),
        fetchPlayerTrophies(playerId),
      ]);

      return {
        profile: profileRes.status === 'fulfilled' ? profileRes.value.response?.[0] || null : null,
        trophies: trophiesRes.status === 'fulfilled' ? trophiesRes.value.response || [] : [],
      };
    } catch (error: any) {
      return rejectWithValue(error.message || 'فشل في تحميل بيانات اللاعب');
    }
  }
);

const playerSlice = createSlice({
  name: 'player',
  initialState,
  reducers: {
    clearPlayer: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(getPlayerDetails.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(getPlayerDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload.profile;
        state.trophies = action.payload.trophies;
      })
      .addCase(getPlayerDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearPlayer } = playerSlice.actions;
export default playerSlice.reducer;
