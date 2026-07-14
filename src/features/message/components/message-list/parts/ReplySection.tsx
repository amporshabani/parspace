import React from "react";
import { CornerUpLeft } from "lucide-react";
import type { IMessage } from "@/features/message/types";
import MessageRenderer from "./MessageRenderer";

interface ReplySectionProps {
  reply: IMessage["reply"];
  isMultiSelectMode: boolean;
  onReplyClick: (e: React.MouseEvent) => void;
}

const ReplySection = ({ reply, isMultiSelectMode, onReplyClick }: ReplySectionProps) => {
  if (!reply || typeof reply.message !== "object") return null;

  const { message: replyMsg } = reply;

  if (!replyMsg) return null;

  return (
    <div
      onClick={(e) => {
        if (isMultiSelectMode) return;
        onReplyClick(e);
      }}
      className="flex items-start gap-1.5 p-1 mb-1 text-xs cursor-pointer border-r-2 border-primary/70 bg-muted/50 text-muted-foreground hover:bg-muted/80 transition-colors w-full rounded-xs"
    >
      {replyMsg.type === "image" && <img src={replyMsg.image} className="w-10 h-10 rounded-sm" />}

      <div className="truncate">
        <span className="font-semibold text-foreground block text-[11px]">
          {replyMsg.sender.firstName} {replyMsg.sender.lastName}
        </span>
        <MessageRenderer text={replyMsg.text || `[${replyMsg.type}]`} />
      </div>
      <CornerUpLeft className="h-3 w-3 mt-0.5 shrink-0 text-primary" />
    </div>
  );
};

export default ReplySection;
