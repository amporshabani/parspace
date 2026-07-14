import { useMutation, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import type {
  EditMessageResponse,
  GetChatMessagesResponse,
  IEditMessageBody,
} from "../../types";
import { editMessageApi } from "../../api/message.api";

interface IEditMessageVariables {
  messageId: string;
  chatId: string;
  body: IEditMessageBody;
}

interface IEditMutationContext {
  previousMessages: InfiniteData<GetChatMessagesResponse, string | null> | undefined;
  chatId: string;
}

export const useEditMessageMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<EditMessageResponse, Error, IEditMessageVariables, IEditMutationContext>({
    mutationFn: ({ messageId, body }) => editMessageApi(messageId, body),

    onMutate: async ({ messageId, chatId, body }) => {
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
              msg._id === messageId
                ? {
                    ...msg,
                    text: body.text.trim(),
                    edited: true,
                    updatedAt: new Date().toISOString(),
                    isPending: true,
                  }
                : msg,
            ),
          }));

          return { ...oldData, pages: updatedPages };
        },
      );

      return { previousMessages, chatId };
    },

    onSuccess: (response, variables, context) => {
      const serverMessage = response.data;
      if (!serverMessage || !context) return;

      queryClient.setQueryData<InfiniteData<GetChatMessagesResponse, string | null>>(
        ["messages", context.chatId],
        (oldData) => {
          if (!oldData) return oldData;

          const updatedPages = oldData.pages.map((page) => ({
            ...page,
            data: page.data.map((msg) => (msg._id === variables.messageId ? serverMessage : msg)),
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
