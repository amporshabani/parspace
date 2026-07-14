import type { IChat } from "@/features/chat/types";
import type { ApiResponse, IUser, IUserMin } from "@/shared/types";

export type TMessageType = "text" | "image" | "voice" | "video";

export interface IMessageReply {
  message: {
    _id: string;
    text?: string;
    type: TMessageType;
    sender: Pick<IUserMin, "firstName" | "lastName">;
    image?: string;
  };
  text?: string;
}

export interface IMessageForwarded {
  fromChat?: Pick<IChat, "_id" | "name" | "avatar">;
  senderName?: string;
}

export interface IMessage {
  _id: string;
  chat: string;
  sender: IUserMin | IUser | string;
  text?: string;
  type: TMessageType;
  seenBy: string[] | IUserMin[];
  reply?: IMessageReply;
  edited: boolean;
  forwarded?: IMessageForwarded;
  voice?: string;
  waveform?: number[];
  image?: string;
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
  tempId?: string;
  isPending?: boolean;
  duration?: number;
}

export interface ISendMessageBody {
  chatId: string;
  text?: string;
  type: TMessageType;
  tempId?: string;
  replyMessageId?: string;
  imageFile?: File;
  signal?: AbortSignal | undefined;
  waveform?: string;
  duration?: number;
  voiceFile?: Blob | File;
}

export interface ISendVoiceBody {
  chatId: string;
  voiceFile: Blob | File;
  tempId?: string;
  replyMessageId?: string;
  waveform: string;
  signal?: AbortSignal | undefined;
  duration: number;
}

export interface ISendImageBody {
  chatId: string;
  imageFile: File;
  text?: string;
  tempId?: string;
  replyMessageId?: string;
  signal?: AbortSignal | undefined;
}

export interface IEditMessageBody {
  text: string;
}

export interface IForwardMessagesBody {
  messageIds: string[];
  targetChatId: string;
  hideSenderName?: boolean;
  hideCaption?: boolean;
  tempIds: string[];
}

export interface IDeleteMessagesBody {
  messageIds: string[];
  chatId: string;
}

export interface IGetMessagesQueryParams {
  beforeTimestamp?: string;
  afterTimestamp?: string;
  limit?: number;
}

export interface IGetContextMessagesParams {
  chatId: string;
  messageId: string;
  limit?: number;
}

export interface IGetContextMessagesQueryParams {
  limit?: number;
}

export interface GetChatMessagesResponse {
  data: IMessage[];
  hasMoreOlder: boolean;
  olderCursor: string | null;
  hasMore: boolean;
  nextCursor: string | null;
  hasMoreNewer: boolean;
  newerCursor: string | null;
}

export interface GetContextMessagesResponse {
  success: boolean;
  data: IMessage[];
  hasMoreOlder: boolean;
  hasMoreNewer: boolean;
  olderCursor: string | null;
  newerCursor: string | null;
}

export type SendMessageResponse = ApiResponse<{
  message: IMessage;
  tempId?: string;
}>;

export type EditMessageResponse = ApiResponse<IMessage>;

export type ForwardMessagesResponse = ApiResponse<
  Array<{
    message: IMessage;
    tempId?: string;
  }>
>;

export type DeleteMessagesResponse = ApiResponse<{
  messageIds: string[];
}>;

export interface ISearchMessagesQueryParams {
  query: string;
  beforeTimestamp?: string;
  limit?: number;
}

export type SearchMessagesResponse = ApiResponse<IMessage[]> & {
  hasMore: boolean;
  nextCursor: string | null;
};
