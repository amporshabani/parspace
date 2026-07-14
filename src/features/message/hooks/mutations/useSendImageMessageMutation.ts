import { useMutation, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import type { IUser, IUserMin } from "@/shared/types";
import type {
  GetChatMessagesResponse,
  IMessage,
  ISendImageBody,
  SendMessageResponse,
} from "../../types";
import { sendImageMessageApi } from "../../api/message.api";
import { uploadControllers } from "@/shared/constants";

interface IImageMutationContext {
  previousMessages: InfiniteData<GetChatMessagesResponse, string | null> | undefined;
  chatId: string;
  tempId?: string;
  localImagePreview: string;
}

export const useSendImageMessageMutation = (user: IUser) => {
  const queryClient = useQueryClient();

  const userMin: IUserMin = {
    _id: user._id,
    firstName: user.firstName,
    lastName: user.lastName,
    avatar: user.avatar,
    avatarColor: user.avatarColor,
  };

  return useMutation<SendMessageResponse, Error, ISendImageBody, IImageMutationContext>({
    mutationFn: (variables) => {
      const controller = uploadControllers.get(variables.tempId || "");
      return sendImageMessageApi({ ...variables, signal: controller?.signal });
    },

    onMutate: async (variables) => {
      const { chatId, tempId, text, imageFile } = variables;

      await queryClient.cancelQueries({ queryKey: ["messages", chatId] });

      const previousMessages = queryClient.getQueryData<
        InfiniteData<GetChatMessagesResponse, string | null>
      >(["messages", chatId]);

      const localImagePreview = URL.createObjectURL(imageFile);

      const optimisticImageMessage: IMessage = {
        _id: tempId || `temp-img-${Date.now()}`,
        chat: chatId,
        text: text?.trim() || undefined,
        type: "image",
        image: localImagePreview,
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
            data: [optimisticImageMessage, ...updatedPages[0].data],
          };

          return { ...oldData, pages: updatedPages };
        },
      );

      return { previousMessages, chatId, tempId, localImagePreview };
    },

    onSuccess: (response, _variables, context) => {
      const serverMessage = response.data?.message;

      if (!serverMessage || !context?.tempId) {
        console.warn("send image message mutation warning: Invalid structure", {
          response,
          context,
        });
        return;
      }

      if (context.localImagePreview) {
        URL.revokeObjectURL(context.localImagePreview);
      }

      queryClient.setQueryData<InfiniteData<GetChatMessagesResponse, string | null>>(
        ["messages", context.chatId],
        (oldData) => {
          if (!oldData) return oldData;

          const updatedPages = oldData.pages.map((page) => ({
            ...page,
            data: page.data.map((msg) => (msg._id === context.tempId ? serverMessage : msg)),
          }));

          return { ...oldData, pages: updatedPages };
        },
      );
    },

    onError: (_err, _variables, context) => {
      if (context?.localImagePreview) {
        URL.revokeObjectURL(context.localImagePreview);
      }

      if (context?.previousMessages) {
        queryClient.setQueryData(["messages", context.chatId], context.previousMessages);
      }
    },
  });
};
