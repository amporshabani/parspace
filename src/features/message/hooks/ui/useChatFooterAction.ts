import { useCreateFirstMessageMutation } from "@/features/message/hooks/mutations/useCreateFirstMessageMutation";
import { useForwardMessagesMutation } from "@/features/message/hooks/mutations/useForwardMessagesMutation";
import { useSendVoiceMessageMutation } from "@/features/message/hooks/mutations/useSendVoiceMessageMutation";
import { useActionMessageStore } from "@/features/message/store/useActionMessageStore";
import { uploadControllers } from "@/shared/constants";
import { useAuth } from "@/shared/hooks/global/useAuth";
import { type RefObject } from "react";
import { toast } from "sonner";
import { useCreateMessageMutation } from "../mutations/useCreateMessageMutation";
import { useEditMessageMutation } from "../mutations/useEditMessageMutation";
import { getFullName } from "@/shared/libs/userHelper";

interface UseChatFooterActionsProps {
  chatId: string;
  editorRef: RefObject<HTMLDivElement | null>;
  clearEditor: () => void;
  setIsEditorEmpty: (isEmpty: boolean) => void;
  setIsRecording: (isRecording: boolean) => void;
  isNewChat?: boolean;
  targetUserId?: string;
}

export const useChatFooterActions = ({
  chatId,
  editorRef,
  clearEditor,
  setIsEditorEmpty,
  setIsRecording,
  isNewChat,
  targetUserId,
}: UseChatFooterActionsProps) => {
  const { user } = useAuth();

  const menuTargetMessage = useActionMessageStore((state) => state.menuTargetMessage);
  const activeMessage = useActionMessageStore((state) => state.activeMessage);
  const mode = useActionMessageStore((state) => state.mode);
  const reset = useActionMessageStore((state) => state.resetAll);
  const selectedMessages = useActionMessageStore((state) => state.selectedMessages);
  const hideCaption = useActionMessageStore((state) => state.hideCaption);
  const hideSenderName = useActionMessageStore((state) => state.hideSenderName);

  const isSelected = selectedMessages.length > 0;

  const { mutate: mutateSendMessage, isPending: isPendingSendMessage } = useCreateMessageMutation(
    user!,
  );
  const { mutate: mutateSendVoice } = useSendVoiceMessageMutation(user!);
  const { mutate: mutateEditMessage, isPending: isPendingEditMessage } = useEditMessageMutation();
  const { mutate: mutateForwardMessage, isPending: isPendingForwardMessage } =
    useForwardMessagesMutation(user!);
  const { mutate: sendFirstMessage } = useCreateFirstMessageMutation();

  const isPending = isPendingSendMessage || isPendingEditMessage || isPendingForwardMessage;

  const handleSendMessage = () => {
    if (!editorRef.current) return;

    const currentText = editorRef.current.innerHTML;
    if (!currentText.trim()) return;

    clearEditor();
    const tempId = `temp-${Date.now()}`;

    const messagePayload = {
      replyMessageId: mode === "reply" ? activeMessage?._id : undefined,
      text: currentText,
      chatId,
      type: "text" as const,
      tempId,
    };

    const mutationOptions = {
      onSuccess: () => reset(),
      onError: (err: any) => {
        console.error(err);
        toast.error("ارسال پیام با خطا مواجه شد.");
        if (editorRef.current) {
          editorRef.current.innerHTML = currentText;
          setIsEditorEmpty(false);
        }
      },
    };

    if (isNewChat && targetUserId) {
      sendFirstMessage(
        {
          ...messagePayload,
          targetUserId,
        },
        mutationOptions,
      );
    } else {
      mutateSendMessage(messagePayload, mutationOptions);
    }
  };

  const handleSendVoice = (audioBlob: Blob, duration: number, waveformData: number[]) => {
    setIsRecording(false);
    const tempId = `temp-voice-${Date.now()}`;
    const voiceFile = new File([audioBlob], `voice_${Date.now()}.webm`, { type: audioBlob.type });

    const controller = new AbortController();
    uploadControllers.set(tempId, controller);

    const messagePayload = {
      replyMessageId: mode === "reply" ? activeMessage?._id : undefined,
      chatId,
      tempId,
      voiceFile,
      waveform: JSON.stringify(waveformData),
      duration,
    };

    const mutationOptions = {
      onSuccess: () => {
        uploadControllers.delete(tempId);
      },
      onError: (err: any) => {
        if (err?.name === "CanceledError" || err?.message === "canceled") {
        } else {
          toast.error("ارسال پیام صوتی با خطا مواجه شد.");
        }
        uploadControllers.delete(tempId);
      },
    };

    if (isNewChat && targetUserId) {
      sendFirstMessage(
        {
          ...messagePayload,
          targetUserId,
          type: "voice",
        },
        mutationOptions,
      );
    } else {
      mutateSendVoice(messagePayload, mutationOptions);
    }
  };

  const handleEditMessage = () => {
    const text = editorRef.current?.innerText;
    if (!activeMessage?._id || !text || activeMessage.text === text) return;

    mutateEditMessage(
      {
        chatId,
        messageId: activeMessage._id,
        body: { text: text.trim() },
      },
      {
        onSuccess: () => reset(),
        onError: (err) => console.log(err),
      },
    );
  };

  const handleForwardMessage = () => {
    const now = Date.now();
    const messagesToForward = isSelected
      ? selectedMessages
      : menuTargetMessage
        ? [menuTargetMessage]
        : [];
    if (messagesToForward.length === 0) return;

    const tempIds = messagesToForward.map((_, i) => `temp-fwd-${now}-${i}`);
    const messageIds = messagesToForward.map((m) => m._id);
    const sourceMessagesData = messagesToForward.map((m) => ({
      type: m.type,
      text: m.text || "",
      voice: m.voice || "",
      image: m.image || "",
      senderName: getFullName(m.sender),
    }));

    mutateForwardMessage(
      {
        targetChatId: chatId,
        messageIds,
        hideSenderName,
        hideCaption,
        tempIds,
        sourceMessagesData,
      },
      {
        onSuccess: () => reset(),
        onError: (err) => {
          console.error(err);
          toast.error("Failed to forward messages.");
        },
      },
    );
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (isPending) return;

      if (mode === "edit") {
        handleEditMessage();
      } else if (mode === "forward") {
        handleForwardMessage();
      } else {
        const currentText = editorRef.current?.innerText?.trim();
        if (currentText) {
          handleSendMessage();
        }
      }
    }
  };

  return {
    mode,
    isSelected,
    isPending,
    handleSendMessage,
    handleSendVoice,
    handleEditMessage,
    handleForwardMessage,
    handleKeyDown,
  };
};
