import { checkHasSeen, MessageRenderer } from "@/features/message";

import { CustomAvatar } from "@/shared/components/common/CustomAvatar";
import { formatMessageTime } from "@/shared/libs/date";
import { getId } from "@/shared/libs/userHelper";
import { cn } from "@/shared/libs/utils";
import { Check, CheckCheck } from "lucide-react";
import { Link } from "react-router";
import type { IChatPopulated } from "../../types";
import { getChatDisplayDetails } from "../../utils/chatHelpers";
import { useOverlayStore } from "@/shared/store/useOverlayStore";

interface ChatItemProps {
  chat: IChatPopulated;
  userId: string | undefined;
  slug: string | undefined;
}

export const ChatItem = ({ chat, userId, slug }: ChatItemProps) => {
  const setSidebarOpen = useOverlayStore((state) => state.setSidebarOpen);

  const { chatName, chatInitials, avatar, avatarColor, isOnline } = getChatDisplayDetails(
    chat,
    userId,
  );
  const isSelected = slug === chat.slug;

  const lastMessage = chat.lastMessage;
  const isOwnMessage = getId(lastMessage?.sender) === userId;
  const hasSeen = checkHasSeen(lastMessage?.seenBy, userId!);

  return (
    <Link
      to={`/a/${chat.slug}`}
      onClick={() => {
        if (window.innerWidth < 768) setSidebarOpen(false);
      }}
      className={cn(
        "flex items-center gap-3 p-3 mx-2 rounded-sm transition-colors group",
        isSelected ? "bg-primary text-primary-foreground" : "hover:bg-muted/60",
      )}
    >
      <div className="relative">
        <CustomAvatar
          src={avatar}
          alt={chatName}
          fallback={chatInitials}
          color={avatarColor}
          isSelected={isSelected}
        />
        {isOnline && (
          <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 border-2 border-background" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex justify-between mb-0.5">
          <span className="font-semibold text-sm truncate">{chatName}</span>
          <span className="text-[11px] opacity-70">
            {formatMessageTime(lastMessage?.createdAt)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 min-w-0">
            {isOwnMessage ? (
              hasSeen ? (
                <CheckCheck className={"h-3 w-3"} />
              ) : (
                <Check className="h-3 w-3" />
              )
            ) : null}
            <p className="text-xs truncate opacity-80">
              <MessageRenderer text={lastMessage?.text || "No messages yet"} />
            </p>
          </div>

          {!!chat.unreadCount && (
            <div className="h-5 min-w-5 px-1 rounded-full bg-secondary text-[10px] font-bold flex items-center justify-center">
              {chat.unreadCount}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ChatItem;
