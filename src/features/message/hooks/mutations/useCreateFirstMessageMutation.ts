import { createChatApi } from "@/features/chat";
import { useMutation, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { createMessageApi, sendImageMessageApi, sendVoiceMessageApi } from "../../api/message.api";
import type { GetChatMessagesResponse, ISendMessageBody, SendMessageResponse } from "../../types";

interface IFirstMessageMutationBody extends ISendMessageBody {
  targetUserId: string;
}

interface IMutationContext {
  previousMessages: InfiniteData<GetChatMessagesResponse, string | null> | undefined;
  chatId: string;
  tempId?: string;
}

export const useCreateFirstMessageMutation = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation<SendMessageResponse, Error, IFirstMessageMutationBody, IMutationContext>({
    mutationFn: async (variables) => {
      const formData = new FormData();
      formData.append("isGroup", "false");
      formData.append("members", JSON.stringify([variables.targetUserId]));

      const response = await createChatApi(formData);

      const chatData = (response as any).chat || response.data;

      const realChatId = chatData?._id || "";
      const realChatSlug = chatData?.slug || "";

      let messageResponse: any;

      if (variables.type === "text") {
        messageResponse = await createMessageApi({
          chatId: realChatId,
          text: variables.text,
          type: variables.type,
          tempId: variables.tempId,
          replyMessageId: variables.replyMessageId,
        });
      } else if (variables.type === "image" && variables.imageFile) {
        messageResponse = await sendImageMessageApi({
          chatId: realChatId,
          imageFile: variables.imageFile,
          tempId: variables.tempId,
          replyMessageId: variables.replyMessageId,
          text: variables.text,
        });
      } else if (
        variables.type === "voice" &&
        variables.voiceFile &&
        variables.duration &&
        variables.waveform
      ) {
        messageResponse = await sendVoiceMessageApi({
          chatId: realChatId,
          voiceFile: variables.voiceFile,
          tempId: variables.tempId,
          duration: variables.duration,
          replyMessageId: variables.replyMessageId,
          waveform: variables.waveform,
        });
      }

      (messageResponse as any).realChatSlug = realChatSlug;
      (messageResponse as any).realChatId = realChatId;
      (messageResponse as any).chatDetails = chatData;

      return messageResponse;
    },

    onSuccess: (response, variables, context) => {
      const serverMessage = response.data?.message || (response as any).data?.data?.message;
      const realChatSlug = (response as any).realChatSlug;
      const realChatId = (response as any).realChatId;
      const chatDetails = (response as any).chatDetails;

      const currentChatId = context?.chatId || variables.chatId;
      if (currentChatId) {
        queryClient.removeQueries({ queryKey: ["messages", currentChatId] });
      }

      if (chatDetails) {
        queryClient.setQueryData(["chat", realChatSlug], {
          success: true,
          message: "چت با موفقیت ایجاد شد.",
          data: chatDetails,
        });
      }

      if (serverMessage) {
        queryClient.setQueryData<InfiniteData<GetChatMessagesResponse, string | null>>(
          ["messages", realChatId],
          () => {
            return {
              pages: [{ data: [serverMessage] } as unknown as GetChatMessagesResponse],
              pageParams: [null],
            };
          },
        );
      }

      queryClient.invalidateQueries({ queryKey: ["chats"] });

      navigate(`/a/${realChatSlug}`, { replace: true });
    },

    onError: (_err, _variables, context) => {
      if (context?.previousMessages) {
        queryClient.setQueryData(["messages", context.chatId], context.previousMessages);
      }
    },
  });
};
