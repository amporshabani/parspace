import { socket } from "@/shared/constants";
import { useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { useEffect } from "react";
import type { IUser, ScrollInfiniteResponse } from "@/shared/types";
import type { IMessage } from "@/features/message";

export const useMessageSocket = (chatId: string | undefined, currentUserId: string | undefined) => {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!chatId || !currentUserId) return;

    socket.emit("chat:join", chatId);
    socket.emit("message:seen", { chatId });

    const handleNewMessage = (payload: IMessage & { tempId?: string }) => {
      if (String(payload.chat) !== String(chatId)) return;

      queryClient.setQueryData<
        InfiniteData<ScrollInfiniteResponse<IMessage[]>, string | undefined>
      >(["messages", chatId], (oldData) => {
        if (!oldData) return oldData;

        const isMessageExists = oldData.pages.some((page) =>
          page.data.some(
            (msg: IMessage) =>
              msg._id === payload._id || (payload.tempId && msg._id === payload.tempId),
          ),
        );

        if (isMessageExists) return oldData;

        const updatedPages = [...oldData.pages];
        updatedPages[0] = {
          ...updatedPages[0],
          data: [payload, ...updatedPages[0].data],
        };

        return { ...oldData, pages: updatedPages };
      });

      socket.emit("message:seen", { chatId });
    };

    const handleSeenUpdated = ({ userId }: { chatId: string; userId: string }) => {
      queryClient.setQueryData<
        InfiniteData<ScrollInfiniteResponse<IMessage[]>, string | undefined>
      >(["messages", chatId], (oldData) => {
        if (!oldData) return oldData;

        const updatedPages = oldData.pages.map((page) => ({
          ...page,
          data: page.data.map((msg) => {
            const seenArray = (Array.isArray(msg.seenBy) ? msg.seenBy : []) as any[];
            const hasAlreadySeen = seenArray.some(
              (id) => (typeof id === "string" ? id : id?._id) === userId,
            );

            if (!hasAlreadySeen) {
              return {
                ...msg,
                seenBy: [...seenArray, userId] as string[] | IUser[],
              };
            }
            return msg;
          }) as IMessage[],
        }));

        return { ...oldData, pages: updatedPages };
      });
    };

    const handleMessageEdited = (payload: IMessage) => {
      if (String(payload.chat) !== String(chatId)) return;

      queryClient.setQueryData<
        InfiniteData<ScrollInfiniteResponse<IMessage[]>, string | undefined>
      >(["messages", chatId], (oldData) => {
        if (!oldData) return oldData;

        const updatedPages = oldData.pages.map((page) => ({
          ...page,
          data: page.data.map((msg) => (msg._id === payload._id ? payload : msg)),
        }));

        return { ...oldData, pages: updatedPages };
      });
    };

    const handleMessagesDeleted = (payload: { chatId: string; messageIds: string[] }) => {
      if (payload.chatId !== chatId) return;

      queryClient.setQueryData<
        InfiniteData<ScrollInfiniteResponse<IMessage[]>, string | undefined>
      >(["messages", chatId], (oldData) => {
        if (!oldData) return oldData;

        const updatedPages = oldData.pages.map((page) => ({
          ...page,
          data: page.data.filter((msg) => !payload.messageIds.includes(msg._id)),
        }));

        return { ...oldData, pages: updatedPages };
      });
    };

    socket.on("message:delete", handleMessagesDeleted);
    socket.on("message:edit", handleMessageEdited);
    socket.on("message:new", handleNewMessage);
    socket.on("message:seen_updated", handleSeenUpdated);

    return () => {
      socket.emit("chat:leave", chatId);

      socket.off("message:delete", handleMessagesDeleted);
      socket.off("message:new", handleNewMessage);
      socket.off("message:edit", handleMessageEdited);
      socket.off("message:seen_updated", handleSeenUpdated);
    };
  }, [chatId, currentUserId, queryClient]);
};
