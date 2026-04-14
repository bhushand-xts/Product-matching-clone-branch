import { create } from 'zustand';

export const useGalleryStore = create((set) => ({
  category: 'All',
  setCategory: (category) => set({ category }),
}));
