import { ChatActions } from "./ChatActions";
import { ChatInfo } from "./ChatInfo";

import { useMessageSearchStore } from "@/features/message/store/useMessageSearchStore";
import type { IChatPopulated } from "../../types";
import { useAuth } from "@/shared/hooks/global/useAuth";
import { getTargetUser } from "../../utils/chatHelpers";
import { Button } from "@/shared/components/ui/button";
import { ArrowLeft, Menu } from "lucide-react";
import { useNavigate } from "react-router";
import { useOverlayStore } from "@/shared/store/useOverlayStore";

const ChatHeader = ({ chat }: { chat: IChatPopulated }) => {
  const navigate = useNavigate();
  const setSidebarOpen = useOverlayStore((state) => state.setSidebarOpen);

  const { user } = useAuth();
  const isSearching = useMessageSearchStore((state) => state.isSearching);
  const setIsSearching = useMessageSearchStore((state) => state.setIsSearching);

  const targetUser = getTargetUser(chat, user?._id!);

  return (
    <div className="h-14 sm:h-16 border-b border-border/60 px-2 sm:px-4 flex items-center justify-between gap-2 bg-card shrink-0 relative rounded-xl shadow-sm transition-all duration-300">
      <div
        className={`items-center gap-2 sm:gap-3 min-w-0 ${isSearching ? "hidden md:flex" : "flex"}`}
      >
        <Button
          variant="ghost"
          size="icon"
          aria-label="Back to chats"
          className="md:hidden h-9 w-9 shrink-0 rounded-full hover:bg-muted"
          onClick={() => navigate("/a")}
        >
          <ArrowLeft className="h-5 w-5 text-muted-foreground" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          aria-label="Open sidebar"
          className="hidden md:flex lg:hidden h-9 w-9 shrink-0 rounded-full hover:bg-muted"
          onClick={(e) => {
            e.stopPropagation();
            setSidebarOpen(true);
          }}
        >
          <Menu className="h-5 w-5 text-muted-foreground" />
        </Button>

        <ChatInfo chat={chat} userId={user?._id} />
      </div>

      <ChatActions
        chatId={chat._id}
        targetUser={targetUser}
        isSearching={isSearching}
        onToggleSearch={() => setIsSearching(!isSearching)}
      />
    </div>
  );
};

export default ChatHeader;
