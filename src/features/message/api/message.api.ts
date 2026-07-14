import { api } from "@/shared/api/axios";
import type {
  DeleteMessagesResponse,
  EditMessageResponse,
  ForwardMessagesResponse,
  GetChatMessagesResponse,
  GetContextMessagesResponse,
  IDeleteMessagesBody,
  IEditMessageBody,
  IForwardMessagesBody,
  IGetContextMessagesParams,
  IGetContextMessagesQueryParams,
  IGetMessagesQueryParams,
  ISearchMessagesQueryParams,
  ISendImageBody,
  ISendMessageBody,
  ISendVoiceBody,
  SearchMessagesResponse,
  SendMessageResponse,
} from "../types";

export const createMessageApi = async (body: ISendMessageBody) => {
  const response = await api.post<SendMessageResponse>("/messages/send-message", body);
  return response.data;
};

export const getMessagesApi = async (chatId: string, params?: IGetMessagesQueryParams) => {
  const response = await api.get<GetChatMessagesResponse>(`/messages/chat-messages/${chatId}`, {
    params: { limit: 25, ...params },
  });
  return response.data;
};

export const getContextMessagesApi = async (
  params: IGetContextMessagesParams,
  queries?: IGetContextMessagesQueryParams,
) => {
  const response = await api.get<GetContextMessagesResponse>(
    `/messages/context/${params.chatId}/${params.messageId}`,
    { params: { limit: 30, ...queries } },
  );
  return response.data;
};

export const sendVoiceMessageApi = async (body: ISendVoiceBody) => {
  const formData = new FormData();
  formData.append("voice", body.voiceFile, "voice_message.mp3");
  formData.append("waveform", body.waveform);
  formData.append("chatId", body.chatId);
  formData.append("duration", body.duration.toString());


  if (body.tempId) formData.append("tempId", body.tempId);
  if (body.replyMessageId) formData.append("replyMessageId", body.replyMessageId);

  const response = await api.post<SendMessageResponse>("/messages/send-voice", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    signal: body.signal,
  });
  return response.data;
};

export const sendImageMessageApi = async (body: ISendImageBody) => {
  const formData = new FormData();
  formData.append("image", body.imageFile, "image_message.jpg");
  formData.append("chatId", body.chatId);

  if (body.text) formData.append("text", body.text);
  if (body.tempId) formData.append("tempId", body.tempId);
  if (body.replyMessageId) formData.append("replyMessageId", body.replyMessageId);

  const response = await api.post<SendMessageResponse>("/messages/send-image", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    signal: body.signal,
  });
  return response.data;
};

export const editMessageApi = async (messageId: string, body: IEditMessageBody) => {
  const response = await api.patch<EditMessageResponse>(
    `/messages/edit-message/${messageId}`,
    body,
  );
  return response.data;
};

export const forwardMessagesApi = async (body: IForwardMessagesBody) => {
  const response = await api.post<ForwardMessagesResponse>("/messages/forward", body);
  return response.data;
};

export const deleteMessagesApi = async (body: IDeleteMessagesBody) => {
  const response = await api.delete<DeleteMessagesResponse>("/messages/delete-messages", {
    data: body,
  });
  return response.data;
};

export const searchMessagesApi = async (chatId: string, params: ISearchMessagesQueryParams) => {
  const response = await api.get<SearchMessagesResponse>(`/messages/search-messages/${chatId}`, {
    params,
  });
  return response.data;
};
