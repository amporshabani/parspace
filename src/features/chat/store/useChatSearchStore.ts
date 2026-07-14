import { create } from "zustand";

interface ChatSearchState {
  searchQuery: string;
  debouncedQuery: string;
  setSearchQuery: (query: string) => void;
  setDebouncedQuery: (query: string) => void;
  resetSearch: () => void;
}

export const useChatSearchStore = create<ChatSearchState>((set) => ({
  searchQuery: "",
  debouncedQuery: "",
  setSearchQuery: (query) => set({ searchQuery: query }),
  setDebouncedQuery: (query) => set({ debouncedQuery: query }),
  resetSearch: () => set({ searchQuery: "", debouncedQuery: "" }),
}));