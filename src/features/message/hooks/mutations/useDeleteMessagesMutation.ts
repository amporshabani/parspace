import { useMutation, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import type {
  IDeleteMessagesBody,
  DeleteMessagesResponse,
  GetChatMessagesResponse,
} from "../../types";
import { deleteMessagesApi } from "../../api/message.api";

interface IDeleteMutationContext {
  previousMessages: InfiniteData<GetChatMessagesResponse, string | null> | undefined;
  chatId: string;
  messageIds: string[];
}

export const useDeleteMessagesMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    DeleteMessagesResponse, 
    Error, 
    IDeleteMessagesBody, 
    IDeleteMutationContext 
  >({
    mutationFn: deleteMessagesApi,

    onMutate: async (body) => {
      const { messageIds, chatId } = body;

      await queryClient.cancelQueries({ queryKey: ["messages", chatId] });

      const previousMessages = queryClient.getQueryData<
        InfiniteData<GetChatMessagesResponse, string | null>
      >(["messages", chatId]);

      queryClient.setQueryData<InfiniteData<GetChatMessagesResponse, string | null>>(
        ["messages", chatId],
        (oldData) => {
          if (!oldData) return oldData;

          const updatedPages = oldData.pages.map((page) => ({
            ...page,
            data: page.data.map((msg) =>
              messageIds.includes(msg._id) ? { ...msg, isDeleting: true } : msg,
            ),
          }));

          return { ...oldData, pages: updatedPages };
        },
      );

      return { previousMessages, chatId, messageIds };
    },

    onSuccess: (_response, _variables, context) => {
      if (!context) return;

      queryClient.setQueryData<InfiniteData<GetChatMessagesResponse, string | null>>(
        ["messages", context.chatId],
        (oldData) => {
          if (!oldData) return oldData;

          const updatedPages = oldData.pages.map((page) => ({
            ...page,
            data: page.data.filter((msg) => !context.messageIds.includes(msg._id)),
          }));

          return { ...oldData, pages: updatedPages };
        },
      );
    },

    onError: (_err, _variables, context) => {
      if (context?.previousMessages) {
        queryClient.setQueryData(["messages", context.chatId], context.previousMessages);
      }
    },
  });
};
