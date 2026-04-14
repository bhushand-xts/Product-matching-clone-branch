import { describe, it, expect } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import {
  selectionReducer,
  setSelectedContentId,
  setTierSelection,
  setAdPlaybackMode,
} from './selectionStore';

describe('selectionStore Redux', () => {
  const createTestStore = () => configureStore({
    reducer: {
      selection: selectionReducer,
    },
  });

  it('initializes with default state', () => {
    const store = createTestStore();
    const state = store.getState().selection;

    expect(state.contentId).toBe(null);
    expect(state.tierSelection).toBe('Tier 1');
    expect(state.adPlaybackMode).toBe('CTA Pause');
  });

  it('updates selectedContentId with setSelectedContentId action', () => {
    const store = createTestStore();

    store.dispatch(setSelectedContentId('content-123'));

    const state = store.getState().selection;
    expect(state.contentId).toBe('content-123');
    expect(state.tierSelection).toBe('Tier 1');
    expect(state.adPlaybackMode).toBe('CTA Pause');
  });

  it('updates tierSelection with setTierSelection action', () => {
    const store = createTestStore();

    store.dispatch(setTierSelection('Tier 2'));

    const state = store.getState().selection;
    expect(state.contentId).toBeNull();
    expect(state.tierSelection).toBe('Tier 2');
    expect(state.adPlaybackMode).toBe('CTA Pause');
  });

  it('updates adPlaybackMode with setAdPlaybackMode action', () => {
    const store = createTestStore();

    store.dispatch(setAdPlaybackMode('Ad Pause'));

    const state = store.getState().selection;
    expect(state.contentId).toBeNull();
    expect(state.tierSelection).toBe('Tier 1');
    expect(state.adPlaybackMode).toBe('Ad Pause');
  });

  it('handles multiple sequential state updates', () => {
    const store = createTestStore();

    store.dispatch(setSelectedContentId('content-456'));
    store.dispatch(setTierSelection('Tier 3'));
    store.dispatch(setAdPlaybackMode('No Pause'));

    const state = store.getState().selection;
    expect(state.contentId).toBe('content-456');
    expect(state.tierSelection).toBe('Tier 3');
    expect(state.adPlaybackMode).toBe('No Pause');
  });

  it('allows updating the same state property multiple times', () => {
    const store = createTestStore();

    store.dispatch(setTierSelection('Tier 1'));
    store.dispatch(setTierSelection('Tier 2'));
    store.dispatch(setTierSelection('Tier 3'));

    const state = store.getState().selection;
    expect(state.tierSelection).toBe('Tier 3');
  });
});
