import { useQuery } from "@tanstack/react-query";
import type { ApiResponse } from "@/shared/types";
import type { IChatPopulated } from "../../types";
import { getChatBySlugApi } from "../../api/chat.api";


export const useGetChatBySlug = (slug: string | undefined) => {
  return useQuery<
    ApiResponse<IChatPopulated>, 
    Error,                       
    IChatPopulated               
  >({
    queryKey: ["chat", slug],
    queryFn: () => getChatBySlugApi(slug as string), 
    
    enabled: !!slug, 
    
    select: (response) => response.data,
  });
};