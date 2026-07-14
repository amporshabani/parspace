import { cn } from "@/shared/libs/utils";
import { lazy, Suspense } from "react";
import type { IMessage } from "../../../types";
import MessageRenderer from "./MessageRenderer";
import MessageStatus from "./MessageStatus";

const VoiceMessagePlayer = lazy(() => import("./VoiceMessagePlayer"));
const ImageMessage = lazy(() => import("./ImageMessage"));

interface MessageContentProps {
  message: IMessage;
  state: {
    isOwnMessage: boolean;
    isSelected: boolean;
    isMessageOnlyEmoji: boolean;
    handleCancelUpload: () => void;
    messageTime: string;
    isSending: boolean;
    userId?: string | undefined;
  };
}

const MessageContent = ({ message, state }: MessageContentProps) => {
  const isVoice = message.type === "voice";
  const isImage = message.type === "image";

  return (
    <div
      className={cn(
        "rounded-sm",
        !isVoice &&
          "px-3 py-2 relative rounded-t-lg! shadow-sm border w-full [word-break:break-word]",
        isImage && "p-0.5 rounded-t-lg!",

        state.isOwnMessage
          ? "dark:bg-secondary dark:text-secondary-foreground bg-primary text-primary-foreground rounded-tr-xs border-border/60"
          : "bg-card text-card-foreground rounded-tl-xs border-border",

        state.isSelected && !isVoice && "ring-2 ring-primary/40",
        state.isMessageOnlyEmoji && "bg-transparent border-none shadow-none px-1 py-0",
      )}
    >
      <Suspense fallback={<div className="min-h-[150px] animate-pulse bg-muted rounded-t-lg" />}>
        {isImage && <ImageMessage imageUrl={message.image || ""} />}
      </Suspense>

      <Suspense fallback={<div className="h-12 w-full animate-pulse bg-muted rounded-md" />}>
        {isVoice && (
          <VoiceMessagePlayer
            voiceUrl={message.voice || ""}
            waveform={message.waveform}
            isOwnMessage={state.isOwnMessage}
            duration={message.duration}
          />
        )}
      </Suspense>

      {message.text && (
        <p
          className={cn(
            "text-sm select-text leading-relaxed font-normal whitespace-pre-wrap",
            state.isMessageOnlyEmoji ? "text-4xl" : "text-inherit",
            isImage && "px-2",
          )}
        >
          <MessageRenderer text={message.text} isBigEmoji={state.isMessageOnlyEmoji} />
        </p>
      )}

      <MessageStatus message={message} state={state} />
    </div>
  );
};

export default MessageContent;
