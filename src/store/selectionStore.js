import { create } from 'zustand';

const STORAGE_KEY = 'kerv_selection';

const loadPersistedSelection = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

const persisted = loadPersistedSelection();

export const useSelectionStore = create((set, get) => ({
  contentId: persisted.contentId ?? null,
  tierSelection: persisted.tierSelection || 'Tier 1',
  adPlaybackMode: persisted.adPlaybackMode || 'CTA Pause',

  setSelectedContentId: (contentId) => set({ contentId }),
  setTierSelection: (tierSelection) => {
    set({ tierSelection });
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ tierSelection, adPlaybackMode: get().adPlaybackMode }),
    );
  },
  setAdPlaybackMode: (adPlaybackMode) => {
    set({ adPlaybackMode });
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ tierSelection: get().tierSelection, adPlaybackMode }),
    );
  },
}));
