import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { useAuthStore } from '../store/authStore';
import { useGalleryStore } from '../store/galleryStore';
import { useSelectionStore } from '../store/selectionStore';

const mockSession = {
  accessToken: 'token',
  idToken: 'id',
  refreshToken: 'refresh',
  tokenType: 'Bearer',
  expiresAt: Date.now() + 3600000,
  user: { name: 'Test', email: 'test@example.com', username: 'test', organization: 'KERV', access: [], emailVerified: true },
};

beforeEach(() => {
  localStorage.clear();
  useAuthStore.setState({ session: null, user: null, isAuthenticated: false, loading: false, error: null });
  useGalleryStore.setState({ category: 'All' });
  useSelectionStore.setState({ contentId: null, tierSelection: 'Tier 1', adPlaybackMode: 'CTA Pause' });
});
afterEach(() => localStorage.clear());

// ─── authStore ────────────────────────────────────────────────────────────────

describe('authStore', () => {
  it('authRequestStart sets loading true', () => {
    useAuthStore.getState().authRequestStart();
    expect(useAuthStore.getState().loading).toBe(true);
    expect(useAuthStore.getState().error).toBeNull();
  });

  it('authRequestComplete sets loading false', () => {
    useAuthStore.getState().authRequestStart();
    useAuthStore.getState().authRequestComplete();
    expect(useAuthStore.getState().loading).toBe(false);
  });

  it('authRequestSuccess sets session and authenticated', () => {
    useAuthStore.getState().authRequestSuccess(mockSession);
    const { session, user, isAuthenticated, loading } = useAuthStore.getState();
    expect(isAuthenticated).toBe(true);
    expect(loading).toBe(false);
    expect(session.accessToken).toBe('token');
    expect(user.email).toBe('test@example.com');
  });

  it('authRequestFailure clears session and sets error', () => {
    useAuthStore.getState().authRequestSuccess(mockSession);
    useAuthStore.getState().authRequestFailure('Login failed');
    const { error, isAuthenticated, session, user } = useAuthStore.getState();
    expect(error).toBe('Login failed');
    expect(isAuthenticated).toBe(false);
    expect(session).toBeNull();
    expect(user).toBeNull();
  });

  it('clearSession resets all auth state', () => {
    useAuthStore.getState().authRequestSuccess(mockSession);
    useAuthStore.getState().clearSession();
    const { session, user, isAuthenticated } = useAuthStore.getState();
    expect(session).toBeNull();
    expect(user).toBeNull();
    expect(isAuthenticated).toBe(false);
  });

  it('clearError sets error to null', () => {
    useAuthStore.setState({ error: 'some error' });
    useAuthStore.getState().clearError();
    expect(useAuthStore.getState().error).toBeNull();
  });

  it('updateUserProfile merges profile into user and session', () => {
    useAuthStore.getState().authRequestSuccess(mockSession);
    useAuthStore.getState().updateUserProfile({ name: 'Updated' });
    const { user, session } = useAuthStore.getState();
    expect(user.name).toBe('Updated');
    expect(session.user.name).toBe('Updated');
  });

  it('updateUserProfile works when session is null', () => {
    useAuthStore.getState().updateUserProfile({ name: 'NoSession' });
    expect(useAuthStore.getState().user).toMatchObject({ name: 'NoSession' });
  });
});

// ─── galleryStore ─────────────────────────────────────────────────────────────

describe('galleryStore', () => {
  it('default category is All', () => {
    expect(useGalleryStore.getState().category).toBe('All');
  });

  it('setCategory updates category', () => {
    useGalleryStore.getState().setCategory('Retail');
    expect(useGalleryStore.getState().category).toBe('Retail');
  });
});

// ─── selectionStore ───────────────────────────────────────────────────────────

describe('selectionStore', () => {
  it('has correct default state', () => {
    const { contentId, adPlaybackMode } = useSelectionStore.getState();
    expect(contentId).toBeNull();
    expect(adPlaybackMode).toBe('CTA Pause');
  });

  it('setSelectedContentId updates contentId', () => {
    useSelectionStore.getState().setSelectedContentId(5);
    expect(useSelectionStore.getState().contentId).toBe(5);
  });

  it('setTierSelection updates tierSelection and persists to localStorage', () => {
    useSelectionStore.getState().setTierSelection('Tier 2');
    expect(useSelectionStore.getState().tierSelection).toBe('Tier 2');
    const stored = JSON.parse(localStorage.getItem('kerv_selection'));
    expect(stored.tierSelection).toBe('Tier 2');
  });

  it('setAdPlaybackMode updates adPlaybackMode and persists to localStorage', () => {
    useSelectionStore.getState().setAdPlaybackMode('Organic Pause');
    expect(useSelectionStore.getState().adPlaybackMode).toBe('Organic Pause');
    const stored = JSON.parse(localStorage.getItem('kerv_selection'));
    expect(stored.adPlaybackMode).toBe('Organic Pause');
  });
});
