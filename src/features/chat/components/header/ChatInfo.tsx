import { Avatar, AvatarFallback, AvatarImage } from "@/shared/components/ui/avatar";
import { useGlobalAssetCache } from "@/shared/hooks/utils/useGlobalAssetCache";
import { formatMessageTime } from "@/shared/libs/date";
import type { IChatPopulated } from "../../types";
import { getChatDisplayDetails } from "../../utils/chatHelpers";
import { toast } from "sonner";
import { NOTIFICATION_MESSAGES } from "@/shared/constants";

interface ChatInfoProps {
  chat: IChatPopulated;
  userId: string | undefined;
}

export const ChatInfo = ({ chat, userId }: ChatInfoProps) => {
  const { chatName, chatInitials, avatar, avatarColor, membersCount, isOnline, lastSeen } =
    getChatDisplayDetails(chat, userId!);

  const { data: cachedAvatarUrl } = useGlobalAssetCache(avatar || "");

  return (
    <div
      className="flex items-center gap-2 cursor-pointer"
      onClick={() => toast.info(NOTIFICATION_MESSAGES.groupInfo)}
    >
      <div className="relative">
        <Avatar className="h-10 w-10">
          {cachedAvatarUrl && <AvatarImage src={cachedAvatarUrl} />}
          <AvatarFallback style={{ backgroundColor: avatarColor }}>{chatInitials}</AvatarFallback>
        </Avatar>
        {!chat.isGroup && isOnline && (
          <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 border-2 border-card" />
        )}
      </div>
      <div className="flex flex-col min-w-0">
        <span className="font-semibold text-sm truncate">{chatName}</span>
        <span className="text-[11px] text-muted-foreground">
          {chat.isGroup
            ? `${membersCount} members`
            : isOnline
              ? "Online"
              : formatMessageTime(lastSeen)}
        </span>
      </div>
    </div>
  );
};
