import { useMutation, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import type { IUser, IUserMin } from "@/shared/types";
import { uploadControllers } from "@/shared/constants";
import type { GetChatMessagesResponse, IMessage, ISendVoiceBody, SendMessageResponse } from "../../types";
import { sendVoiceMessageApi } from "../../api/message.api";

interface IVoiceMutationContext {
  previousMessages: InfiniteData<GetChatMessagesResponse, string | null> | undefined;
  chatId: string;
  tempId?: string;
}

export const useSendVoiceMessageMutation = (user: IUser) => {
  const queryClient = useQueryClient();

  const userMin: IUserMin = {
    _id: user._id,
    firstName: user.firstName,
    lastName: user.lastName,
    avatar: user.avatar,
    avatarColor: user.avatarColor,
  };

  return useMutation<SendMessageResponse, Error, ISendVoiceBody, IVoiceMutationContext>({
    mutationFn: (variables) => {
      const controller = uploadControllers.get(variables.tempId || "");

      return sendVoiceMessageApi({
        ...variables,
        signal: controller?.signal,
      });
    },

    onMutate: async (variables) => {
      const { chatId, tempId, waveform,duration } = variables;

      await queryClient.cancelQueries({ queryKey: ["messages", chatId] });

      const previousMessages = queryClient.getQueryData<
        InfiniteData<GetChatMessagesResponse, string | null>
      >(["messages", chatId]);

      const parsedWaveform: number[] =
        typeof waveform === "string" ? JSON.parse(waveform) : waveform;

      const optimisticVoiceMessage: IMessage = {
        _id: tempId || `temp-voice-${Date.now()}`,
        chat: chatId,
        text: "",
        type: "voice",
        voice: "blob:local-voice-placeholder",
        sender: userMin,
        waveform: parsedWaveform,
        seenBy: [user._id],
        edited: false,
        isPinned: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isPending: true,
        duration
      };

      queryClient.setQueryData<InfiniteData<GetChatMessagesResponse, string | null>>(
        ["messages", chatId],
        (oldData) => {
          if (!oldData || oldData.pages.length === 0) return oldData;
          const updatedPages = [...oldData.pages];

          updatedPages[0] = {
            ...updatedPages[0],
            data: [optimisticVoiceMessage, ...updatedPages[0].data],
          };

          return { ...oldData, pages: updatedPages };
        },
      );

      return { previousMessages, chatId, tempId };
    },

    onSuccess: (response, _variables, context) => {
      const serverMessage = response.data?.message;

      if (!serverMessage || !context?.tempId) {
        console.warn("send voice message mutation warning: Invalid structure", {
          response,
          context,
        });
        return;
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
      if (context?.previousMessages) {
        queryClient.setQueryData(["messages", context.chatId], context.previousMessages);
      }
    },
  });
};
