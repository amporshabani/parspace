import { useQueryClient } from "@tanstack/react-query";
import { scrollToMessage } from "../../utils/scrollToMessage";
import { getContextMessagesApi } from "../../api/message.api";
import type { GetChatMessagesResponse } from "../../types";
import { useChatScrollStore } from "../../store/useChatScrollStore";
import { useCallback } from "react"; 

export const useJumpToMessage = (chatId: string | undefined) => {
  const queryClient = useQueryClient();
  const { jumpToId, setJumpToId } = useChatScrollStore();

  const jumpTo = useCallback(async (targetId: string) => {
    if (!chatId || !targetId) return;

    setJumpToId(targetId);

    const success = scrollToMessage(targetId);
    if (success) {
      setTimeout(() => setJumpToId(null), 400);
      return;
    }

    try {
      const response = await getContextMessagesApi({
        chatId,
        messageId: targetId,
      });

      if (response.success && response.data) {
        queryClient.setQueryData<{ pages: GetChatMessagesResponse[]; pageParams: any[] }>(
          ["messages", chatId],
          {
            pages: [
              {
                data: response.data,
                hasMoreOlder: response.hasMoreOlder,
                olderCursor: response.olderCursor,
                hasMoreNewer: response.hasMoreNewer,
                newerCursor: response.newerCursor,
                hasMore: response.hasMoreOlder,
                nextCursor: response.olderCursor,
              },
            ],
            pageParams: [undefined],
          },
        );

        setTimeout(() => {
          scrollToMessage(targetId);

          setTimeout(() => {
            setJumpToId(null);
          }, 500);
        }, 100);
      } else {
        setJumpToId(null);
      }
    } catch (error) {
      console.error("❌ [JumpToMessage] Failed to fetch context messages:", error);
      setJumpToId(null);
    }
  }, [chatId, queryClient, setJumpToId]); 

  return { jumpTo, isJumping: jumpToId !== null };
};