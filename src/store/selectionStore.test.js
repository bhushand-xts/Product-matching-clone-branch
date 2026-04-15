import { describe, expect, it, beforeEach } from 'vitest';
import { useSelectionStore } from './selectionStore';

const resetSelectionStore = () => {
  useSelectionStore.setState({
    contentId: null,
    tierSelection: 'Tier 1',
    adPlaybackMode: 'CTA Pause',
  });
};

describe('selectionStore Zustand', () => {
  beforeEach(() => {
    localStorage.clear();
    resetSelectionStore();
  });

  it('initializes with default state', () => {
    const state = useSelectionStore.getState();

    expect(state.contentId).toBeNull();
    expect(state.tierSelection).toBe('Tier 1');
    expect(state.adPlaybackMode).toBe('CTA Pause');
  });

  it('updates selectedContentId with setSelectedContentId action', () => {
    useSelectionStore.getState().setSelectedContentId('content-123');

    const state = useSelectionStore.getState();
    expect(state.contentId).toBe('content-123');
    expect(state.tierSelection).toBe('Tier 1');
    expect(state.adPlaybackMode).toBe('CTA Pause');
  });

  it('updates tierSelection with setTierSelection action', () => {
    useSelectionStore.getState().setTierSelection('Tier 2');

    const state = useSelectionStore.getState();
    expect(state.contentId).toBeNull();
    expect(state.tierSelection).toBe('Tier 2');
    expect(state.adPlaybackMode).toBe('CTA Pause');
  });

  it('updates adPlaybackMode with setAdPlaybackMode action', () => {
    useSelectionStore.getState().setAdPlaybackMode('Ad Pause');

    const state = useSelectionStore.getState();
    expect(state.contentId).toBeNull();
    expect(state.tierSelection).toBe('Tier 1');
    expect(state.adPlaybackMode).toBe('Ad Pause');
  });

  it('handles multiple sequential state updates', () => {
    useSelectionStore.getState().setSelectedContentId('content-456');
    useSelectionStore.getState().setTierSelection('Tier 3');
    useSelectionStore.getState().setAdPlaybackMode('No Pause');

    const state = useSelectionStore.getState();
    expect(state.contentId).toBe('content-456');
    expect(state.tierSelection).toBe('Tier 3');
    expect(state.adPlaybackMode).toBe('No Pause');
  });

  it('allows updating the same state property multiple times', () => {
    useSelectionStore.getState().setTierSelection('Tier 1');
    useSelectionStore.getState().setTierSelection('Tier 2');
    useSelectionStore.getState().setTierSelection('Tier 3');

    const state = useSelectionStore.getState();
    expect(state.tierSelection).toBe('Tier 3');
  });
});
