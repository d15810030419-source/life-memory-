import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import memoriesReducer from './memoriesSlice';
import uiReducer from './uiSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    memories: memoriesReducer,
    ui: uiReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
