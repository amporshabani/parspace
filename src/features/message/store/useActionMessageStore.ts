import { create } from "zustand";
import type { IMessage } from "../types";
import { getFullName } from "@/shared/libs/userHelper";
import { convertEmojiImagesToText } from "../utils/emojisHelper";

interface ActionMessageState {
  mode: "" | "reply" | "edit" | "forward";
  activeMessage: IMessage | null;
  menuTargetMessage: IMessage | null;
  selectedMessages: IMessage[];
  forwardList: IMessage[] | null;
  hideSenderName: boolean;
  hideCaption: boolean;

  setReplyMode: (message: IMessage) => void;
  setEditMode: (message: IMessage) => void;
  setMenuTarget: (message: IMessage) => void;
  toggleSelect: (message: IMessage) => void;
  setForwardList: (messages: IMessage[] | null) => void;

  copy: () => void;

  toggleHideSenderName: () => void;
  toggleHideCaption: () => void;
  cancelMode: () => void;
  clearSelection: () => void;
  resetAll: () => void;
}

export const useActionMessageStore = create<ActionMessageState>((set, get) => ({
  mode: "",
  activeMessage: null,
  selectedMessages: [],
  forwardList: null,
  hideSenderName: false,
  hideCaption: false,
  menuTargetMessage: null,

  setReplyMode: (message) => set({ mode: "reply", activeMessage: message }),

  setEditMode: (message) => set({ mode: "edit", activeMessage: message }),

  setMenuTarget: (message) => set({ menuTargetMessage: message }),

  setForwardList: (messages) => set({ mode: "forward", forwardList: messages }),

  toggleSelect: (message) => {
    const { selectedMessages } = get();
    const exists = selectedMessages.some((m) => m._id === message._id);
    set({
      selectedMessages: exists
        ? selectedMessages.filter((m) => m._id !== message._id)
        : [...selectedMessages, message],
    });
  },

  copy: () => {
    const selectedMessages = get().selectedMessages;
    const menuTargetMessage = get().menuTargetMessage;

    if (selectedMessages.length > 0) {
      navigator.clipboard.writeText(
        selectedMessages
          .map((m) => {
            // تبدیل متن پیام قبل از کپی شدن
            const cleanText = m.text ? convertEmojiImagesToText(m.text) : `${[m.type]}`;
            return `>${getFullName(m.sender)}: \n ${cleanText}`;
          })
          .join("\n"),
      );
      return;
    }

    if (menuTargetMessage?.text) {
      // تبدیل متن پیام تک انتخابی قبل از کپی شدن
      const cleanText = convertEmojiImagesToText(menuTargetMessage.text);
      navigator.clipboard.writeText(cleanText);
      return;
    }
  },

  toggleHideSenderName: () => set((state) => ({ hideSenderName: !state.hideSenderName })),
  toggleHideCaption: () => set((state) => ({ hideCaption: !state.hideCaption })),

  cancelMode: () => set({ mode: "", activeMessage: null }),
  clearSelection: () => set({ selectedMessages: [] }),
  resetAll: () => set({ mode: "", activeMessage: null, selectedMessages: [], forwardList: null }),
}));
