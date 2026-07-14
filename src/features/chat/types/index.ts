import type { IMessage } from "@/features/message";
import type { IUser } from "@/shared/types";

export interface IChat {
  _id: string;
  name?: string;
  isGroup: boolean;
  avatar?: string;
  avatarColor?: string;
  slug?: string;
  members: string[];
  groupAdmin?: string;
  lastMessage?: string;
  unreadCount?: number;
  createdAt: string;
  updatedAt: string;
  isMockChat?: IChat;
}

export interface IChatPopulated extends Omit<IChat, "members" | "groupAdmin" | "lastMessage"> {
  members: IUser[];
  groupAdmin?: IUser;
  lastMessage?: IMessage;
}

export interface ISearchChatsQueryParams {
  q?: string;
  page?: number;
  limit?: number;
}

export type SearchChatItem =
  | (IChatPopulated & { itemType: "chat"; unreadCount: number })
  | (IUser & { itemType: "user" });

export interface SearchChatsResponse {
  data: SearchChatItem[];
  pagination: {
    totalChats: number;
    currentPage: number;
    hasMore: boolean;
  };
}
