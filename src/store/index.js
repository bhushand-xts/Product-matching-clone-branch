import { configureStore } from '@reduxjs/toolkit';
import { authReducer } from './authStore';
import { galleryReducer } from './galleryStore';
import { selectionReducer } from './selectionStore';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    gallery: galleryReducer,
    selection: selectionReducer,
  },
});
