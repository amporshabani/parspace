import { Check, CheckCheck, Loader2 } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/libs/utils";
import { checkHasSeen } from "@/features/message/utils/messageHelper";
import type { IMessage } from "@/features/message/types";

interface MessageStatusProps {
  message: IMessage;
  state: {
    isOwnMessage: boolean;
    isSending: boolean;
    messageTime: string;
    handleCancelUpload: () => void;
    userId?: string;
  };
}
const MessageStatus = ({ message, state }: MessageStatusProps) => {
  const isVoice = message.type === "voice";
  const hasSeen = checkHasSeen(message.seenBy, state.userId!);

  const isMediaUploading =
    message._id && (message._id.startsWith("temp-image") || message._id.startsWith("temp-voice"));

  return (
    <div
      className={cn(
        "flex items-center gap-1 mt-1 text-[10px] select-none transition-colors",
        isVoice && "px-1 text-muted-foreground",
        state.isOwnMessage
          ? "dark:text-secondary-foreground text-primary-foreground  justify-end"
          : "text-foreground justify-start",
      )}
    >
      {message.edited && !isVoice && <span className="text-[9px] opacity-80">edited</span>}

      <span>{state.messageTime}</span>

      {state.isOwnMessage &&
        !state.isSending &&
        (hasSeen ? (
          <CheckCheck
            className={cn("h-3.5 w-3.5", isVoice ? "text-primary" : "text-primary-foreground")}
          />
        ) : (
          <Check className="h-3.5 w-3.5 opacity-90" />
        ))}

      {state.isSending && (
        <div className="flex items-center gap-1">
          <Loader2
            className={cn(
              "h-3 w-3 animate-spin",
              state.isOwnMessage
                ? "text-primary-foreground dark:text-secondary-foreground"
                : "text-foreground",
            )}
          />

          {isMediaUploading && (
            <Button
              onClick={(e) => {
                e.stopPropagation();
                state.handleCancelUpload();
              }}
              variant="link"
              className={cn(
                "text-[10px] h-auto p-0 m-0 font-medium hover:no-underline",
                state.isOwnMessage && "text-destructive underline",
              )}
            >
              Cancel
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default MessageStatus;
