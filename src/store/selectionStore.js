import { createSlice } from '@reduxjs/toolkit';

const selectionSlice = createSlice({
  name: 'selection',
  initialState: {
    contentId: null,
    tierSelection: 'Categorical Product Match',
    adPlaybackMode: 'CTA Pause',
  },
  reducers: {
    setSelectedContentId(state, action) {
      state.contentId = action.payload;
    },
    setTierSelection(state, action) {
      state.tierSelection = action.payload;
    },
    setAdPlaybackMode(state, action) {
      state.adPlaybackMode = action.payload;
    },
  },
});

export const { setAdPlaybackMode, setSelectedContentId, setTierSelection } = selectionSlice.actions;
export const selectionReducer = selectionSlice.reducer;
