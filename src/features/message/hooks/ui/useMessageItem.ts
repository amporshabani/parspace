import { isOnlyEmojis } from "@/features/message/utils/emojisHelper";
import { uploadControllers } from "@/shared/constants";
import { useAuth } from "@/shared/hooks/global/useAuth";
import type { IUser } from "@/shared/types";
import { useActionMessageStore } from "../../store/useActionMessageStore";
import type { IMessage } from "../../types";
import { useJumpToMessage } from "./useJumpToMessage";
import { formatMessageTime } from "@/shared/libs/date";
import { getFullName } from "@/shared/libs/userHelper";

export const useMessageItem = (message: IMessage, chatId: string) => {
  const { user } = useAuth();
  const isOwnMessage = user?._id === (message.sender as IUser)?._id;
  const isSending = !!(message._id?.startsWith("temp-") || message.isPending);
  const { jumpTo } = useJumpToMessage(chatId);

  const setMenuTarget = useActionMessageStore((state) => state.setMenuTarget);
  const toggleSelect = useActionMessageStore((state) => state.toggleSelect);
  const setReplyMode = useActionMessageStore((state) => state.setReplyMode);

  const isSelected = useActionMessageStore((state) =>
    state.selectedMessages.some((m) => m._id === message._id),
  );

  const isMultiSelectMode = useActionMessageStore((state) => state.selectedMessages.length > 0);

  const handleReplyScroll = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!message.reply?.message) return;
    const targetId =
      typeof message.reply.message === "object" ? message.reply.message._id : message.reply.message;
    jumpTo(targetId);
  };

  const handleCancelUpload = () => {
    if (message._id) uploadControllers.get(message._id)?.abort();
  };

  const messageTime = message.createdAt ? formatMessageTime(message.createdAt) : "";
  const isMessageOnlyEmoji =
    message.type === "text" && message.text ? isOnlyEmojis(message.text) : false;

  return {
    isOwnMessage,
    isSending,
    isSelected,
    isMultiSelectMode,
    senderName: getFullName(message.sender),
    messageTime,
    isMessageOnlyEmoji,
    setMenuTarget,
    toggleSelect,
    handleReplyScroll,
    handleCancelUpload,
    userId: user?._id,
    setReplyMode,
  };
};
