import { useState } from "react";

import { Button } from "@/shared/components/ui/button";
import { useAuth } from "@/shared/hooks/global/useAuth";
import { cn } from "@/shared/libs/utils";
import { useOverlayStore } from "@/shared/store/useOverlayStore";
import { useSidebarSocket } from "../../hooks/socket/useSidebarSocket";

import NewChatPanel from "@/features/contact/components/NewChatPanel";
import CreateGroupModal from "../modals/CreateGroupModal";
import ChatList from "./ChatList";
import SidebarHeader from "./SidebarHeader";

const Sidebar = () => {
  const { user } = useAuth();
  const isCreateGroupOpen = useOverlayStore((state) => state.isCreateGroupOpen);
  const setCreateGroupOpen = useOverlayStore((state) => state.setCreateGroupOpen);

  useSidebarSocket(user?._id!);

  const [activePanel, setActivePanel] = useState<"chats" | "new-chat">("chats");
  const [isGroupMode, setIsGroupMode] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<any[]>([]);

  const handleBackToChats = () => {
    setActivePanel("chats");
    setIsGroupMode(false);
    setSelectedUsers([]);
  };

  return (
    <div className="relative flex flex-col h-full w-full bg-card border-r border-border/40 select-none overflow-hidden">
      <div
        className={cn(
          "flex flex-col h-full w-full  gap-3 animate-in fade-in duration-200",
          activePanel !== "chats" && "hidden",
        )}
      >
        <SidebarHeader />

        <div className="flex-1 overflow-hidden flex flex-col">
          <ChatList />
        </div>

        <Button
          onClick={() => setActivePanel("new-chat")}
          size={"sm"}
          variant="secondary"
          className="flex justify-center items-center gap-2 rounded-xs"
        >
          New Chat
        </Button>
      </div>

      <div className={cn("h-full w-full", activePanel !== "new-chat" && "hidden")}>
        <NewChatPanel
          isGroupMode={isGroupMode}
          setIsGroupMode={setIsGroupMode}
          selectedUsers={selectedUsers}
          setSelectedUsers={setSelectedUsers}
          onBack={handleBackToChats}
          onOpenModal={() => setCreateGroupOpen(true)}
          activePanel={activePanel}
        />
      </div>

      {isCreateGroupOpen && (
        <CreateGroupModal
          selectedUsers={selectedUsers}
          onRemoveUser={(id) => setSelectedUsers((prev) => prev.filter((u) => u._id !== id))}
          handleBackToChats={handleBackToChats}
        />
      )}
    </div>
  );
};

export default Sidebar;
