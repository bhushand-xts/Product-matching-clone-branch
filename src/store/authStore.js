import { create } from 'zustand';
import { isSessionAuthenticated, readStoredSession } from '../services/authService';

const persistedSession = readStoredSession();

export const useAuthStore = create((set) => ({
  session: persistedSession,
  user: persistedSession?.user || null,
  isAuthenticated: isSessionAuthenticated(persistedSession),
  loading: false,
  error: null,

  authRequestStart: () => set({ loading: true, error: null }),
  authRequestComplete: () => set({ loading: false }),
  authRequestSuccess: (session) => set({ session, user: session.user, isAuthenticated: true, loading: false, error: null }),
  authRequestFailure: (error) => set({ loading: false, error, isAuthenticated: false, session: null, user: null }),
  clearSession: () => set({ loading: false, error: null, isAuthenticated: false, session: null, user: null }),
  clearError: () => set({ error: null }),
  updateUserProfile: (profile) =>
    set((state) => {
      const nextUser = { ...(state.user || {}), ...profile };
      return {
        user: nextUser,
        session: state.session ? { ...state.session, user: nextUser } : state.session,
      };
    }),
}));
