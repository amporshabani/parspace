import { api } from "@/shared/api/axios";
import type { ApiResponse } from "@/shared/types";
import type {
  IChatPopulated,
  ISearchChatsQueryParams,
  SearchChatsResponse,
} from "../types";

export const getUserChatsApi = async () => {
  const response = await api.get<ApiResponse<IChatPopulated[]>>("/chats/user-chats");
  return response.data;
};

export const createChatApi = async (data: FormData) => {
  const response = await api.post<ApiResponse<IChatPopulated>>("/chats/create", data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

export const getChatBySlugApi = async (slug: string) => {
  const response = await api.get<ApiResponse<IChatPopulated>>(`/chats/user-chats/${slug}`);
  return response.data;
};

export const searchChatsApi = async (params: ISearchChatsQueryParams) => {
  const response = await api.get<ApiResponse<SearchChatsResponse>>("/chats/search", {
    params,
  });
  return response.data;
};
