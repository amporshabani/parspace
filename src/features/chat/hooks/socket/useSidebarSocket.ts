import { socket } from "@/shared/constants";
import { useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { useEffect } from "react";
import type { ApiResponse, IUser } from "@/shared/types";
import { useParams } from "react-router";
import type { IChatPopulated, SearchChatItem, SearchChatsResponse } from "../../types";
import type { IMessage } from "@/features/message";

export const useSidebarSocket = (currentUserId: string | undefined) => {
  const queryClient = useQueryClient();
  const { slug: activeChatSlug } = useParams<{ slug: string }>();

  useEffect(() => {
    if (!currentUserId) return;

    const isChatItem = (
      item: SearchChatItem,
    ): item is IChatPopulated & { itemType: "chat"; unreadCount: number } => {
      return item.itemType === "chat";
    };

    const handleNewChat = (newChat: IChatPopulated) => {
      const socketChatItem: SearchChatItem = {
        ...newChat,
        itemType: "chat",
        unreadCount: 0,
      };

      queryClient.setQueriesData<InfiniteData<ApiResponse<SearchChatsResponse>>>(
        { queryKey: ["chats", "search"], exact: false },
        (oldInfiniteData) => {
          if (!oldInfiniteData || !oldInfiniteData.pages || oldInfiniteData.pages.length === 0) {
            return oldInfiniteData;
          }

          const chatExists = oldInfiniteData.pages.some((page) =>
            page?.data?.data?.some((c) => String(c._id) === String(newChat._id)),
          );
          if (chatExists) return oldInfiniteData;

          const finalPages = oldInfiniteData.pages.map((page, index) => {
            if (index === 0 && page?.data?.data) {
              return {
                ...page,
                data: {
                  ...page.data,
                  data: [socketChatItem, ...page.data.data],
                },
              };
            }
            return page;
          });

          return {
            ...oldInfiniteData,
            pages: finalPages,
          };
        },
      );
    };

    const handleSidebarUpdate = (payload: { chatId: string; lastMessage: IMessage }) => {
      queryClient.setQueriesData<InfiniteData<ApiResponse<SearchChatsResponse>>>(
        { queryKey: ["chats", "search"], exact: false },
        (oldInfiniteData) => {
          if (!oldInfiniteData || !oldInfiniteData.pages) return oldInfiniteData;

          const updatedPages = oldInfiniteData.pages.map((page) => {
            if (!page?.data?.data || !Array.isArray(page.data.data)) return page;

            const updatedChats = page.data.data.map((item): SearchChatItem => {
              if (!isChatItem(item)) return item;

              if (item._id === payload.chatId) {
                const isOwnMessage = payload.lastMessage.sender === currentUserId;
                const isChatActive = activeChatSlug === item._id || activeChatSlug === item.slug;
                const shouldIncrement = !isOwnMessage && !isChatActive;

                return {
                  ...item,
                  lastMessage: payload.lastMessage,
                  unreadCount: shouldIncrement
                    ? (item.unreadCount || 0) + 1
                    : item.unreadCount || 0,
                };
              }
              return item;
            });

            return {
              ...page,
              data: { ...page.data, data: updatedChats },
            };
          });

          let allItems = updatedPages.flatMap((page) => page?.data?.data || []);

          allItems.sort((a, b) => {
            const dateA =
              isChatItem(a) && a.lastMessage?.createdAt
                ? new Date(a.lastMessage.createdAt).getTime()
                : 0;
            const dateB =
              isChatItem(b) && b.lastMessage?.createdAt
                ? new Date(b.lastMessage.createdAt).getTime()
                : 0;
            return dateB - dateA;
          });

          let itemIndex = 0;
          const finalPages = updatedPages.map((page) => {
            if (!page?.data?.data) return page;
            const pageSize = page.data.data.length;
            const pageItems = allItems.slice(itemIndex, itemIndex + pageSize);
            itemIndex += pageSize;
            return {
              ...page,
              data: { ...page.data, data: pageItems },
            };
          });

          return {
            ...oldInfiniteData,
            pages: finalPages,
          };
        },
      );
    };

    const handleSeenUpdated = (payload: { chatId: string; userId: string }) => {
      queryClient.setQueriesData<InfiniteData<ApiResponse<SearchChatsResponse>>>(
        { queryKey: ["chats", "search"], exact: false },
        (oldInfiniteData) => {
          if (!oldInfiniteData || !oldInfiniteData.pages) return oldInfiniteData;

          const updatedPages = oldInfiniteData.pages.map((page) => {
            if (!page?.data?.data || !Array.isArray(page.data.data)) return page;

            const updatedChats = page.data.data.map((item): SearchChatItem => {
              if (!isChatItem(item)) return item;

              if (item._id === payload.chatId) {
                const isMySeen = payload.userId === currentUserId;

                let updatedLastMessage = item.lastMessage;
                if (item.lastMessage) {
                  const seenArray = Array.isArray(item.lastMessage.seenBy)
                    ? item.lastMessage.seenBy
                    : [];
                  const alreadySeen = seenArray.some(
                    (u: any) => (typeof u === "string" ? u : u?._id) === payload.userId,
                  );

                  if (!alreadySeen) {
                    updatedLastMessage = {
                      ...item.lastMessage,
                      seenBy: [...seenArray, payload.userId] as string[],
                    };
                  }
                }

                return {
                  ...item,
                  lastMessage: updatedLastMessage,
                  unreadCount: isMySeen ? 0 : item.unreadCount,
                };
              }
              return item;
            });

            return {
              ...page,
              data: { ...page.data, data: updatedChats },
            };
          });

          return {
            ...oldInfiniteData,
            pages: updatedPages,
          };
        },
      );
    };

    const handleUserStatusChange = (payload: {
      userId: string;
      isOnline: boolean;
      lastSeen?: string;
    }) => {
      queryClient.setQueriesData<InfiniteData<ApiResponse<SearchChatsResponse>>>(
        { queryKey: ["chats", "search"], exact: false },
        (oldInfiniteData) => {
          if (!oldInfiniteData || !oldInfiniteData.pages) return oldInfiniteData;

          const updatedPages = oldInfiniteData.pages.map((page) => {
            if (!page?.data?.data || !Array.isArray(page.data.data)) return page;

            const updatedChats = page.data.data.map((item): SearchChatItem => {
              if (!isChatItem(item)) return item;
              if (!item.members || !Array.isArray(item.members)) return item;

              const updatedMembers = item.members.map((member) => {
                if (member && member._id === payload.userId) {
                  return {
                    ...member,
                    isOnline: payload.isOnline,
                    lastSeen: payload.lastSeen || member.lastSeen,
                  };
                }
                return member;
              });

              return { ...item, members: updatedMembers };
            });

            return {
              ...page,
              data: { ...page.data, data: updatedChats },
            };
          });

          return {
            ...oldInfiniteData,
            pages: updatedPages,
          };
        },
      );

      queryClient.setQueriesData(
        { queryKey: ["user-contacts"] },
        (oldResponse: { data: IUser[] }) => {
          if (!oldResponse || !oldResponse.data || !Array.isArray(oldResponse.data)) {
            return oldResponse;
          }

          const updatedContacts = oldResponse.data.map((contact) => {
            if (contact._id === payload.userId) {
              return {
                ...contact,
                isOnline: payload.isOnline,
                lastSeen: payload.lastSeen,
              };
            }
            return contact;
          });

          return {
            ...oldResponse,
            data: updatedContacts,
          };
        },
      );
      if (activeChatSlug) {
        queryClient.setQueriesData<ApiResponse<any>>(
          { queryKey: ["chat", activeChatSlug] },
          (oldResponse) => {
            if (!oldResponse || !oldResponse.data) return oldResponse;
            const chatData = oldResponse.data;

            if (chatData.members && Array.isArray(chatData.members)) {
              const updatedMembers = chatData.members.map((member: any) =>
                member._id === payload.userId
                  ? { ...member, isOnline: payload.isOnline, lastSeen: payload.lastSeen }
                  : member,
              );
              return {
                ...oldResponse,
                data: { ...chatData, members: updatedMembers },
              };
            }
            return oldResponse;
          },
        );
      }
    };

    socket.on("chat:new", handleNewChat);
    socket.on("chat:update_sidebar", handleSidebarUpdate);
    socket.on("message:seen_updated", handleSeenUpdated);
    socket.on("user:status_change", handleUserStatusChange);

    return () => {
      socket.off("chat:new", handleNewChat);
      socket.off("chat:update_sidebar", handleSidebarUpdate);
      socket.off("message:seen_updated", handleSeenUpdated);
      socket.off("user:status_change", handleUserStatusChange);
    };
  }, [currentUserId, queryClient, activeChatSlug]);
};
