import { useMutation, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import type { IUser, IUserMin } from "@/shared/types";
import type {
  ForwardMessagesResponse,
  GetChatMessagesResponse,
  IForwardMessagesBody,
  IMessage,
  TMessageType,
} from "../../types";
import { forwardMessagesApi } from "../../api/message.api";

interface IExtendedForwardBody extends IForwardMessagesBody {
  sourceMessagesData: Array<{
    type: string;
    text?: string;
    voice?: string;
    image?: string;
    senderName: string;
  }>;
}

interface IForwardMutationContext {
  previousMessages: InfiniteData<GetChatMessagesResponse, string | null> | undefined;
  targetChatId: string;
  tempIds: string[];
}

export const useForwardMessagesMutation = (user: IUser) => {
  const queryClient = useQueryClient();

  const userMin: IUserMin = {
    _id: user._id,
    firstName: user.firstName,
    lastName: user.lastName,
    avatar: user.avatar,
    avatarColor: user.avatarColor,
  };

  return useMutation<ForwardMessagesResponse, Error, IExtendedForwardBody, IForwardMutationContext>(
    {
      mutationFn: forwardMessagesApi,

      onMutate: async (variables) => {
        const { targetChatId, tempIds, sourceMessagesData, hideSenderName, hideCaption } =
          variables;

        await queryClient.cancelQueries({ queryKey: ["messages", targetChatId] });

        const previousMessages = queryClient.getQueryData<
          InfiniteData<GetChatMessagesResponse, string | null>
        >(["messages", targetChatId]);

        const optimisticMessages: IMessage[] = sourceMessagesData.map((msg, index) => {
          const hasCaption = msg.type !== "text" && msg.text;
          const dynamicText = hideCaption && hasCaption ? "" : msg.text || "";

          const messageData: IMessage = {
            _id: tempIds[index] || `temp-forward-${Date.now()}-${index}`,
            chat: targetChatId,
            text: dynamicText,
            type: msg.type as TMessageType,
            voice: msg.voice,
            image: msg.image,
            sender: userMin,
            seenBy: [user._id],
            edited: false,
            isPinned: false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            isPending: true,
          };

          if (!hideSenderName) {
            messageData.forwarded = {
              fromChat: undefined,
              senderName: msg.senderName,
            };
          }

          return messageData;
        });

        queryClient.setQueryData<InfiniteData<GetChatMessagesResponse, string | null>>(
          ["messages", targetChatId],
          (oldData) => {
            if (!oldData || oldData.pages.length === 0) return oldData;

            const updatedPages = [...oldData.pages];
            updatedPages[0] = {
              ...updatedPages[0],
              data: [...optimisticMessages, ...updatedPages[0].data],
            };

            return { ...oldData, pages: updatedPages };
          },
        );

        return { previousMessages, targetChatId, tempIds };
      },

      onSuccess: (response, _variables, context) => {
        const serverMessages = response.data;
        if (!serverMessages || !Array.isArray(serverMessages) || !context) return;

        queryClient.setQueryData<InfiniteData<GetChatMessagesResponse, string | null>>(
          ["messages", context.targetChatId],
          (oldData) => {
            if (!oldData) return oldData;

            const updatedPages = oldData.pages.map((page) => ({
              ...page,
              data: page.data.map((msg) => {
                const tempIndex = context.tempIds.indexOf(msg._id);

                if (tempIndex !== -1 && serverMessages[tempIndex]) {
                  return serverMessages[tempIndex].message;
                }
                return msg;
              }),
            }));

            return { ...oldData, pages: updatedPages };
          },
        );
      },

      onError: (_err, _variables, context) => {
        if (context?.previousMessages) {
          queryClient.setQueryData(["messages", context.targetChatId], context.previousMessages);
        }
      },
    },
  );
};
