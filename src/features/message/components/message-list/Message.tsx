import { Checkbox } from "@/shared/components/ui/checkbox";
import { cn } from "@/shared/libs/utils";
import { Reply } from "lucide-react";
import { memo } from "react";
import { useMessageItem } from "../../hooks/ui/useMessageItem";
import { useSwipeToReply } from "../../hooks/ui/useSwipeToReply";
import type { IMessage } from "../../types";
import ReplySection from "./parts/ReplySection";
import ForwardedSection from "./parts/ForwardedSection";
import MessageContent from "./parts/MessageContent";

interface MessageProps {
  message: IMessage;
  chatId: string | undefined;
  onContextMenu: (e: React.MouseEvent, message: IMessage) => void;
  isGroup: boolean;
}

const Message = ({ message, chatId, onContextMenu, isGroup }: MessageProps) => {
  const state = useMessageItem(message, chatId!);

  const { contentRef, iconRef } = useSwipeToReply({
    onReply: () => state.setReplyMode(message),
    disabled: state.isMultiSelectMode,
  });

  const handleItemClick = () => {
    if (state.isMultiSelectMode) {
      state.toggleSelect(message);
    }
  };

  return (
    <div
      className={cn(
        "flex flex-col w-full shrink-0 py-0.5 transition-colors duration-200",
        state.isMultiSelectMode && "cursor-pointer select-none active:bg-muted/30",
        state.isSelected && "bg-primary/5",
      )}
      onContextMenu={(e) => !state.isMultiSelectMode && onContextMenu(e, message)}
    >
      <div
        data-message-id={message._id}
        onClick={handleItemClick}
        className="flex w-full items-center px-4"
      >
        {state.isMultiSelectMode && (
          <div
            className="flex items-center justify-center shrink-0 w-5 h-5 mr-3 animate-in fade-in slide-in-from-left-3 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <Checkbox
              checked={state.isSelected}
              onCheckedChange={() => state.toggleSelect(message)}
              className="h-4 w-4 rounded border-muted-foreground/40 data-[state=checked]:bg-primary"
            />
          </div>
        )}

        <div
          className={cn(
            "relative flex flex-col max-w-[75%] md:max-w-[60%] shrink-0",
            state.isOwnMessage ? "ml-auto" : "mr-auto",
          )}
        >
          <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center">
            <div
              ref={iconRef}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-muted-foreground opacity-0"
            >
              <Reply className="h-4 w-4" />
            </div>
          </div>

          <div ref={contentRef} className="flex flex-col" style={{ touchAction: "pan-y" }}>
            {isGroup && !state.isOwnMessage && (
              <span className="text-[11px] font-medium text-primary mb-0.5 px-1">
                {state.senderName}
              </span>
            )}
            <ReplySection
              reply={message.reply}
              isMultiSelectMode={state.isMultiSelectMode}
              onReplyClick={state.handleReplyScroll}
            />
            <ForwardedSection forwarded={message.forwarded} />
            <MessageContent message={message} state={state} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default memo(Message);
