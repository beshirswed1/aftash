import { configureStore } from '@reduxjs/toolkit';
import matchesReducer from './slices/matchesSlice';
import statsReducer from './slices/statsSlice';
import liveStreamReducer from './slices/liveStreamSlice';
import teamReducer from './slices/teamSlice';
import playerReducer from './slices/playerSlice';

export const store = configureStore({
  reducer: {
    matches: matchesReducer,
    stats: statsReducer,
    liveStream: liveStreamReducer,
    team: teamReducer,
    player: playerReducer,
  },
  devTools: process.env.NODE_ENV !== 'production',
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
