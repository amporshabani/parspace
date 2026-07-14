import { ContextMenuPortal } from "@/shared/components/common/ContextMenuPortal";
import { useAuth } from "@/shared/hooks/global/useAuth";
import { useContextMenu } from "@/shared/hooks/utils/useContextMenu";
import { Loader2 } from "lucide-react";
import { useEffect, useRef, useLayoutEffect } from "react";
import { useInfiniteScroll } from "../../../../shared/hooks/utils/useInfiniteScroll";
import { useGetChatMessages } from "../../hooks/queries/useGetChatMessages";
import { useMessageSocket } from "../../hooks/socket/useMessageSocket";
import type { IMessage } from "../../types";
import MenuContent from "./context-menu/MenuContent";
import Message from "./Message";
import { LoadingState } from "@/shared/components/common/LoadingState";
import { Loading } from "@/shared/components/graphics/Loading";
import { useJumpToMessage } from "../../hooks/ui/useJumpToMessage";

interface MessageListProps {
  chatId: string | undefined;
  isGroup?: boolean;
}

const MessageList = ({ chatId, isGroup }: MessageListProps) => {
  const { user } = useAuth();
  const isGroupChat = !!isGroup;
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const prevScrollHeightRef = useRef<number>(0);

  const { isJumping } = useJumpToMessage(chatId);

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    fetchPreviousPage,
    hasPreviousPage,
    isFetchingPreviousPage,
    isLoading,
  } = useGetChatMessages(chatId);

  useMessageSocket(chatId, user?._id);

  const allMessages = data?.pages.flatMap((page) => page.data) || [];
  const lastMessageIdRef = useRef<string | null>(null);
  const { menu, openMenu, closeMenu } = useContextMenu<IMessage>();

  const topObserverRef = useInfiniteScroll({
    hasNextPage: hasNextPage && !isJumping,
    isFetchingNextPage,
    fetchNextPage,
    rootMargin: "40px",
  });

  const bottomObserverRef = useInfiniteScroll({
    hasNextPage: hasPreviousPage && !isJumping,
    isFetchingNextPage: isFetchingPreviousPage,
    fetchNextPage: fetchPreviousPage,
    rootMargin: "40px",
  });

  useLayoutEffect(() => {
    if (isFetchingPreviousPage) {
      prevScrollHeightRef.current = scrollContainerRef.current?.scrollHeight || 0;
    }
  }, [isFetchingPreviousPage]);

  useLayoutEffect(() => {
    const container = scrollContainerRef.current;
    if (!isFetchingPreviousPage && prevScrollHeightRef.current > 0 && container) {
      const delta = container.scrollHeight - prevScrollHeightRef.current;
      if (delta > 0) {
        container.scrollTop -= delta;
      }
      prevScrollHeightRef.current = 0;
    }
  }, [allMessages.length, isFetchingPreviousPage]);

  useEffect(() => {
    const latestMessage: any = allMessages[0];
    if (!latestMessage) return;
    const latestId = latestMessage._id || latestMessage.tempId;
    if (lastMessageIdRef.current && lastMessageIdRef.current !== latestId) {
      const container = scrollContainerRef.current;
      if (container) {
        const isMyMessage = latestMessage.sender._id === user?._id;
        const isNearBottom = Math.abs(container.scrollTop) < 100;

        if (!hasPreviousPage && (isMyMessage || isNearBottom)) {
          container.scrollTop = 0;
        }
      }
    }
    lastMessageIdRef.current = latestId;
  }, [allMessages, user?._id, hasPreviousPage]);

  if (isLoading) {
    return <LoadingState message="Loading messages..." icon={<Loading size={100} />} />;
  }

  return (
    <div
      ref={scrollContainerRef}
      className="relative w-full h-full overflow-y-auto flex custom-scrollbar flex-col-reverse"
      style={{ overflowAnchor: "none" }}
    >
      <div
        ref={bottomObserverRef}
        key="bottom-chat-observer"
        className={`w-full flex items-center justify-center ${
          hasPreviousPage ? "h-10 min-h-[40px]" : "h-0 overflow-hidden"
        }`}
      >
        {isFetchingPreviousPage && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground/80">
            <Loader2 className="h-3 w-3 animate-spin" />
            <span>Loading newer messages...</span>
          </div>
        )}
      </div>

      {allMessages.map((message) => (
        <Message
          key={message._id || message.tempId}
          message={message}
          chatId={chatId}
          onContextMenu={openMenu}
          isGroup={isGroupChat}
        />
      ))}

      <div
        ref={topObserverRef}
        key="top-chat-observer"
        className={`w-full flex items-center justify-center ${
          hasNextPage ? "h-10 min-h-[40px]" : "h-0 overflow-hidden"
        }`}
      >
        {isFetchingNextPage && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground/80">
            <Loader2 className="h-3 w-3 animate-spin" />
            <span>Loading older messages...</span>
          </div>
        )}
      </div>

      {menu && (
        <ContextMenuPortal x={menu.x} y={menu.y}>
          <MenuContent message={menu.target} isGroup={isGroupChat} onClose={closeMenu} />
        </ContextMenuPortal>
      )}
    </div>
  );
};

export default MessageList;
