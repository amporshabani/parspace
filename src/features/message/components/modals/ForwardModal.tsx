import type { IChatPopulated } from "@/features/chat";
import { useActionMessageStore } from "@/features/message/store/useActionMessageStore";
import { CustomAvatar } from "@/shared/components/common/CustomAvatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { useAuth } from "@/shared/hooks/global/useAuth";
import { useOverlayStore } from "@/shared/store/useOverlayStore";
import { useNavigate } from "react-router";
import { useShallow } from "zustand/react/shallow";
import { getChatDisplayDetails, useGetUserChats } from "@/features/chat";

const ForwardModal = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const isForwardOpen = useOverlayStore((state) => state.isForwardOpen);
  const setForwardOpen = useOverlayStore((state) => state.setForwardOpen);

  const { selectedMessages, menuTargetMessage, setForwardList } = useActionMessageStore(
    useShallow((state) => ({
      selectedMessages: state.selectedMessages,
      menuTargetMessage: state.menuTargetMessage,
      setForwardList: state.setForwardList,
    })),
  );

  const { data, isLoading } = useGetUserChats();
  const isSelected = selectedMessages.length > 0;

  const handleForwardToChat = (chat: IChatPopulated) => {
    const messagesToForward = isSelected
      ? selectedMessages
      : menuTargetMessage
        ? [menuTargetMessage]
        : [];

    if (messagesToForward.length === 0) return;

    setForwardList(messagesToForward);
    setForwardOpen(false);

    navigate(`/a/${chat.slug}`);
  };

  return (
    <Dialog onOpenChange={setForwardOpen} open={isForwardOpen}>
      <DialogContent className="sm:max-w-[420px] p-0 overflow-hidden flex flex-col h-[400px] max-h-[85vh]">
        <DialogHeader className="p-4 border-b shrink-0">
          <DialogTitle className="text-base font-semibold">Forward message to</DialogTitle>
          <DialogDescription className="text-xs">
            Select a conversation to forward the selected content.
          </DialogDescription>
        </DialogHeader>

        <div className="overflow-y-auto flex-1 custom-scrollbar py-2 flex flex-col min-h-0">
          {isLoading && (
            <div className="text-xs text-muted-foreground p-8 text-center animate-pulse">
              Loading conversations...
            </div>
          )}

          {!isLoading &&
            data?.map((chat) => {
              const { chatName, avatar, avatarColor, chatInitials } = getChatDisplayDetails(
                chat,
                user?._id,
              );

              return (
                <div
                  key={chat._id}
                  onClick={() => handleForwardToChat(chat)}
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-muted/60 cursor-pointer transition-colors select-none"
                >
                  <CustomAvatar
                    alt={chatName}
                    fallback={chatInitials}
                    color={avatarColor}
                    src={avatar}
                  />
                  <span className="text-sm font-medium truncate text-foreground flex-1">
                    {chatName}
                  </span>
                </div>
              );
            })}

          {!isLoading && data?.length === 0 && (
            <div className="text-xs text-muted-foreground p-8 text-center">
              No active chats found.
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ForwardModal;
