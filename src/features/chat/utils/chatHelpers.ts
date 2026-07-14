import type { IUser } from "@/shared/types";
import type { IChatPopulated } from "../types";
import { getInitials } from "@/shared/libs/getInitials";

export const getTargetUser = (
  chat: IChatPopulated | null | undefined,
  currentUserId: string,
): IUser | null => {
  if (!chat || typeof chat === "string" || chat.isGroup) return null;

  const otherParticipant = chat.members?.find((member) => member._id !== currentUserId);

  return typeof otherParticipant === "object" ? otherParticipant : null;
};


interface ChatDisplayDetails {
  chatName: string;
  chatInitials: string;
  avatar: string | undefined;
  avatarColor: string | undefined;
  membersCount: number;
  isGroup: boolean;
  isOnline?: boolean;
  lastSeen?: string;
}

export const getChatDisplayDetails = (
  chat: IChatPopulated | any,
  currentUserId: string | undefined,
): ChatDisplayDetails => {
  if (!chat) {
    return {
      chatName: "گفتگو وجود ندارد",
      chatInitials: "CH",
      avatar: undefined,
      avatarColor: undefined,
      membersCount: 0,
      isGroup: false,
    };
  }

  const isGroup = !!chat.isGroup;
  const membersCount = chat.members?.length ?? 0;

  if (isGroup) {
    const chatName = chat.name || "گروه بدون نام";
    return {
      chatName,
      chatInitials: getInitials(chatName),
      avatar: chat.avatar,
      avatarColor: chat.avatarColor || "#6366f1",
      membersCount,
      isGroup,
    };
  }

  const targetUser = getTargetUser(chat, currentUserId || "");
  const chatName = targetUser
    ? `${targetUser.firstName || ""} ${targetUser.lastName || ""}`.trim() || "کاربر ناشناس"
    : "کاربر ناشناس";

  return {
    chatName,
    chatInitials: getInitials(chatName),
    avatar: targetUser?.avatar,
    avatarColor: targetUser?.avatarColor || "#6366f1",
    membersCount: 0,
    isGroup,
    isOnline: targetUser?.isOnline,
    lastSeen: targetUser?.lastSeen,
  };
};
