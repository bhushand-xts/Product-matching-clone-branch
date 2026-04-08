import { createSlice } from '@reduxjs/toolkit';
import { isSessionAuthenticated, readStoredSession } from '../services/authService';

const persistedSession = readStoredSession();

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    session: persistedSession,
    user: persistedSession?.user || null,
    isAuthenticated: isSessionAuthenticated(persistedSession),
    loading: false,
    error: null,
  },
  reducers: {
    authRequestStart(state) {
      state.loading = true;
      state.error = null;
    },
    authRequestComplete(state) {
      state.loading = false;
    },
    authRequestSuccess(state, action) {
      state.session = action.payload;
      state.user = action.payload.user;
      state.isAuthenticated = true;
      state.loading = false;
      state.error = null;
    },
    authRequestFailure(state, action) {
      state.loading = false;
      state.error = action.payload;
      state.isAuthenticated = false;
      state.session = null;
      state.user = null;
    },
    clearSession(state) {
      state.loading = false;
      state.error = null;
      state.isAuthenticated = false;
      state.session = null;
      state.user = null;
    },
    clearError(state) {
      state.error = null;
    },
    updateUserProfile(state, action) {
      const nextUser = {
        ...(state.user || {}),
        ...action.payload,
      };

      state.user = nextUser;

      if (state.session) {
        state.session = {
          ...state.session,
          user: nextUser,
        };
      }
    },
  },
});

export const { authRequestComplete, authRequestFailure, authRequestStart, authRequestSuccess, clearError, clearSession, updateUserProfile } = authSlice.actions;
export const authReducer = authSlice.reducer;
