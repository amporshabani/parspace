import { useQuery } from "@tanstack/react-query";
import type { ApiResponse } from "@/shared/types";
import type { IChatPopulated } from "../../types";
import { getUserChatsApi } from "../../api/chat.api";

export const useGetUserChats = () => {
  return useQuery<
    ApiResponse<IChatPopulated[]>, 
    Error,                         
    IChatPopulated[]               
  >({
    queryKey: ["user-chats"],
    queryFn: getUserChatsApi,
    
    staleTime: 1000 * 60 * 60 * 24, 
    
    select: (response) => response.data,
  });
};