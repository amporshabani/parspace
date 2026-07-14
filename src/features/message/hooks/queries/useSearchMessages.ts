
import { useInfiniteQuery, type InfiniteData } from "@tanstack/react-query";
import type { ISearchMessagesQueryParams, SearchMessagesResponse } from "../../types";
import { searchMessagesApi } from "../../api/message.api";

interface UseSearchMessagesProps {
  chatId: string | undefined;
  searchQuery: string;
}

export const useSearchMessages= ({ chatId, searchQuery }: UseSearchMessagesProps) => {
  const trimmedQuery = searchQuery.trim();

  return useInfiniteQuery<
    SearchMessagesResponse,
    Error,
    InfiniteData<SearchMessagesResponse, string | null>,
    [string, string, string | undefined, string],
    string | null
  >({
    queryKey: ["messages", "search", chatId, trimmedQuery],

    queryFn: ({ pageParam }) => {
      const queryParams: ISearchMessagesQueryParams = {
        query: trimmedQuery,
        beforeTimestamp: pageParam || undefined,
        limit: 20,
      };

      return searchMessagesApi(chatId as string, queryParams);
    },
    initialPageParam: null,
    
    getNextPageParam: (lastPage) => {
      if (!lastPage) return undefined;
      
      return lastPage.hasMore ? lastPage.nextCursor : null;
    },
    
    enabled: !!chatId && trimmedQuery.length >= 2,
    staleTime: 5000,
  });
};