import { ArrowRight } from "lucide-react";
import type { IMessage } from "../../../types";

interface ForwardedSectionProps {
  forwarded: IMessage["forwarded"];
}

const ForwardedSection = ({ forwarded }: ForwardedSectionProps) => {
  if (!forwarded) return null;

  return (
    <div className="flex items-center gap-1 text-[11px] text-muted-foreground mb-1 px-1">
      <ArrowRight className="h-3 w-3" />
      <span>
        Forwarded from <b>{forwarded.senderName || "Unknown"}</b>
      </span>
    </div>
  );
};

export default ForwardedSection;