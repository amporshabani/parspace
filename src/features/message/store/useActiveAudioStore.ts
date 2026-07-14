import { create } from "zustand";

interface ActiveAudioState {
  activeAudioUrl: string | null;
  setActiveAudioUrl: (url: string | null) => void;
}

export const useActiveAudioStore = create<ActiveAudioState>((set) => ({
  activeAudioUrl: null,
  setActiveAudioUrl: (url) => set({ activeAudioUrl: url }),
}));
