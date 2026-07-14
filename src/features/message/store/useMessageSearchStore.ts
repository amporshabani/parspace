import { create } from "zustand";

interface MessageSearchState {
  isSearching: boolean;
  searchQuery: string;
  foundMessageIds: string[];
  currentIndex: number;
  isHideSearchResult: boolean;
  setIsSearching: (val: boolean) => void;
  toggleHideSearchResult: () => void;
  setSearchQuery: (val: string) => void;
  setFoundMessages: (ids: string[]) => void;
  setCurrentIndexById: (id: string) => void;
  nextResult: () => void;
  prevResult: () => void;
  resetSearch: () => void;
}

export const useMessageSearchStore = create<MessageSearchState>((set, get) => ({
  isSearching: false,
  isHideSearchResult: false,
  searchQuery: "",
  foundMessageIds: [],
  currentIndex: -1,

  setIsSearching: (val) => set({ isSearching: val }),
  toggleHideSearchResult: () => set((state) => ({ isHideSearchResult: !state.isHideSearchResult })),
  setSearchQuery: (val) => set({ searchQuery: val }),
  
  setFoundMessages: (ids) => {
    const currentIds = get().foundMessageIds;
    if (JSON.stringify(currentIds) !== JSON.stringify(ids)) {
      set({ foundMessageIds: ids });
    }
  },

  setCurrentIndexById: (id: string) => {
    const { foundMessageIds } = get();
    const idx = foundMessageIds.indexOf(id);
    if (idx !== -1) set({ currentIndex: idx });
  },

  nextResult: () => {
    const { currentIndex, foundMessageIds } = get();
    if (foundMessageIds.length === 0) return;
    const nextIdx = currentIndex < foundMessageIds.length - 1 ? currentIndex + 1 : 0;
    set({ currentIndex: nextIdx });
  },

  prevResult: () => {
    const { currentIndex, foundMessageIds } = get();
    if (foundMessageIds.length === 0) return;
    const prevIdx = currentIndex > 0 ? currentIndex - 1 : foundMessageIds.length - 1;
    set({ currentIndex: prevIdx });
  },

  resetSearch: () => set({ isSearching: false, searchQuery: "", foundMessageIds: [], currentIndex: -1 }),
}));