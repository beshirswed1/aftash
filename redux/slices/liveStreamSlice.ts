import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchStreamLink } from '../../services/liveStreamApi';

interface LiveStreamState {
  currentStreamUrl: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: LiveStreamState = {
  currentStreamUrl: null,
  loading: false,
  error: null,
};

export const getStreamUrl = createAsyncThunk(
  'liveStream/getStreamUrl',
  async (matchSlug: string, { rejectWithValue }) => {
    try {
      const data = await fetchStreamLink(matchSlug);
      // Depending on API response, we will extract the exact streaming URL.
      // Usually, it's something like { streaming_url: "..." } or an array of links
      return data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch stream');
    }
  }
);

const liveStreamSlice = createSlice({
  name: 'liveStream',
  initialState,
  reducers: {
    clearStream: (state) => {
      state.currentStreamUrl = null;
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(getStreamUrl.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getStreamUrl.fulfilled, (state, action) => {
        state.loading = false;
        // Setting the raw data for testing, will be adjusted based on the API response structure
        state.currentStreamUrl = action.payload.link || action.payload || null;
      })
      .addCase(getStreamUrl.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearStream } = liveStreamSlice.actions;
export default liveStreamSlice.reducer;
