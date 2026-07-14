import { create } from "zustand";

interface ChatScrollInterface {
  jumpToId: string | null;
  setJumpToId: (id: string | null) => void;

}

export const useChatScrollStore = create<ChatScrollInterface>((set) => ({
  jumpToId: null,
  setJumpToId: (id) => set({ jumpToId: id }),

}));