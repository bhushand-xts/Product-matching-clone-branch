import { createSlice } from '@reduxjs/toolkit';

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

const selectionSlice = createSlice({
  name: 'selection',
  initialState: {
    contentId: null,
    tierSelection: persisted.tierSelection || 'Categorical Product Match',
    adPlaybackMode: persisted.adPlaybackMode || 'CTA Pause',
  },
  reducers: {
    setSelectedContentId(state, action) {
      state.contentId = action.payload;
    },
    setTierSelection(state, action) {
      state.tierSelection = action.payload;
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ tierSelection: action.payload, adPlaybackMode: state.adPlaybackMode }));
    },
    setAdPlaybackMode(state, action) {
      state.adPlaybackMode = action.payload;
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ tierSelection: state.tierSelection, adPlaybackMode: action.payload }));
    },
  },
});

export const { setAdPlaybackMode, setSelectedContentId, setTierSelection } = selectionSlice.actions;
export const selectionReducer = selectionSlice.reducer;
