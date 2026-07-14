import type { IUser, IUserMin } from "@/shared/types";
import { useMutation, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import type { GetChatMessagesResponse, IMessage, ISendMessageBody, SendMessageResponse } from "../../types";
import { createMessageApi } from "../../api/message.api";


interface IMutationContext {
  previousMessages: InfiniteData<GetChatMessagesResponse, string | null> | undefined;
  chatId: string;
  tempId?: string;
}

export const useCreateMessageMutation = (user: IUser) => {
  const queryClient = useQueryClient();

  const userMin: IUserMin = {
    _id: user._id,
    firstName: user.firstName,
    lastName: user.lastName,
    avatar: user.avatar,
    avatarColor: user.avatarColor,
  };

  return useMutation<
    SendMessageResponse,      
    Error,                    
    ISendMessageBody,         
    IMutationContext          
  >({
    mutationFn: createMessageApi,

    onMutate: async (newMessageData) => {
      const { chatId, text, type, tempId } = newMessageData;

      await queryClient.cancelQueries({ queryKey: ["messages", chatId] });

      const previousMessages = queryClient.getQueryData<
        InfiniteData<GetChatMessagesResponse, string | null>
      >(["messages", chatId]);

      const optimisticMessage: IMessage = {
        _id: tempId || `temp-${Date.now()}`,
        chat: chatId,
        text: text || "",
        type: type,
        sender: userMin,
        seenBy: [user._id],
        edited: false,
        isPinned: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isPending: true, 
      };

      queryClient.setQueryData<InfiniteData<GetChatMessagesResponse, string | null>>(
        ["messages", chatId],
        (oldData) => {
          if (!oldData || oldData.pages.length === 0) return oldData;
          
          const updatedPages = [...oldData.pages];
          
          updatedPages[0] = {
            ...updatedPages[0],
            data: [optimisticMessage, ...updatedPages[0].data],
          };

          return { ...oldData, pages: updatedPages };
        }
      );

      return { previousMessages, chatId, tempId };
    },

    onSuccess: (response, _variables, context) => {
      const serverMessage = response.data?.message;

      if (!serverMessage || !context?.tempId) {
        console.warn("create message mutation: Invalid response structure", { response, context });
        return;
      }

      queryClient.setQueryData<InfiniteData<GetChatMessagesResponse, string | null>>(
        ["messages", context.chatId],
        (oldData) => {
          if (!oldData) return oldData;

          const updatedPages = oldData.pages.map((page) => ({
            ...page,
            data: page.data.map((msg) => 
              msg._id === context.tempId ? serverMessage : msg
            ),
          }));

          return { ...oldData, pages: updatedPages };
        }
      );
    },

    onError: (_err, _variables, context) => {
      if (context?.previousMessages) {
        queryClient.setQueryData(["messages", context.chatId], context.previousMessages);
      }
    },
  });
};