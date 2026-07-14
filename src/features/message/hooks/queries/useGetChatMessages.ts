import { getMessagesApi } from "@/features/message/api/message.api";
import type { GetChatMessagesResponse, IGetMessagesQueryParams } from "@/features/message/types";
import { useInfiniteQuery, type InfiniteData } from "@tanstack/react-query";


export const useGetChatMessages = (chatId: string | undefined) => {
  return useInfiniteQuery<
    GetChatMessagesResponse, 
    Error, 
    InfiniteData<GetChatMessagesResponse, string | null>, 
    [string, string | undefined], 
    IGetMessagesQueryParams | undefined 
  >({
    queryKey: ["messages", chatId],
    queryFn: ({ pageParam }) => {
      return getMessagesApi(chatId as string, {
        limit: 25,
        ...pageParam,
      });
    },
    initialPageParam: undefined,

    getNextPageParam: (lastPage) => {
      if (lastPage.hasMoreOlder && lastPage.olderCursor) {
        return { beforeTimestamp: lastPage.olderCursor };
      }
      if (lastPage.hasMore && lastPage.nextCursor) {
        return { beforeTimestamp: lastPage.nextCursor };
      }
      return undefined;
    },

    getPreviousPageParam: (firstPage) => {
      if (firstPage.hasMoreNewer && firstPage.newerCursor) {
        return { afterTimestamp: firstPage.newerCursor };
      }
      return undefined;
    },

    enabled: !!chatId,
    staleTime: 0,
    gcTime: 1000 * 60 * 5,
  });
};
