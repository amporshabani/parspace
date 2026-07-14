import { create } from "zustand";

interface OverlayState {
  isDeleteOpen: boolean;
  isForwardOpen: boolean;
  isUploadOpen: boolean;
  isSidebarOpen: boolean;
  isCreateGroupOpen: boolean;

  setDeleteOpen: (open: boolean) => void;
  setForwardOpen: (open: boolean) => void;
  setIsUploadOpen: (open: boolean) => void;
  setSidebarOpen: (open: boolean) => void;
  setCreateGroupOpen: (open: boolean) => void;
}

export const useOverlayStore = create<OverlayState>((set) => ({
  isDeleteOpen: false,
  isForwardOpen: false,
  isUploadOpen: false,
  isSidebarOpen: false,
  isCreateGroupOpen: false,

  setDeleteOpen: (open) => set({ isDeleteOpen: open }),
  setForwardOpen: (open) => set({ isForwardOpen: open }),
  setIsUploadOpen: (open) => set({ isUploadOpen: open }),
  setSidebarOpen: (open) => set({ isSidebarOpen: open }),
  setCreateGroupOpen: (open) => set({ isCreateGroupOpen: open }),
}));