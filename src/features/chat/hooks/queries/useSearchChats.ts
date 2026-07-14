import { useInfiniteQuery, type InfiniteData } from "@tanstack/react-query";

import type { ApiResponse } from "@/shared/types";
import { useDebounce } from "@/shared/hooks/utils/useDebounce";
import type { SearchChatsResponse } from "../../types";
import { searchChatsApi } from "../../api/chat.api";

export const useSearchChats = (searchQuery: string) => {
  const debouncedQuery = useDebounce<string>(searchQuery, 500);

  return useInfiniteQuery<
    ApiResponse<SearchChatsResponse>,
    Error,
    InfiniteData<ApiResponse<SearchChatsResponse>, number>,
    [string, string, string],
    number
  >({
    queryKey: ["chats", "search", debouncedQuery],
    queryFn: ({ pageParam }) => {
      return searchChatsApi({
        q: debouncedQuery,
        page: pageParam,
        limit: 15,
      });
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const { currentPage, hasMore } = lastPage.data.pagination;
      return hasMore ? currentPage + 1 : undefined;
    },
    staleTime: 0,
    gcTime: 1000 * 60 * 5,
  });
};
