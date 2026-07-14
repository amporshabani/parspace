import { ChatHeader, getTargetUser, useGetChatBySlug, useTrackRooms } from "@/features/chat";
import {
  ChatFooter,
  DeleteModal,
  ForwardModal,
  MessageList,
  UploadModal,
  useActionMessageStore,
  useMessageSearchStore,
} from "@/features/message";
import { EmptyChatSvg } from "@/shared/components/graphics/EmptyChatSvg";
import { useAuth } from "@/shared/hooks/global/useAuth";
import { useOverlayStore } from "@/shared/store/useOverlayStore";
import { useEffect } from "react";
import { useParams } from "react-router";

const ChatPage = () => {
  useTrackRooms();
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();

  const { data: chatDetails, isLoading } = useGetChatBySlug(slug);

  const isForwardOpen = useOverlayStore((state) => state.isForwardOpen);
  const isDeleteOpen = useOverlayStore((state) => state.isDeleteOpen);
  const isUploadOpen = useOverlayStore((state) => state.isUploadOpen);

  const mode = useActionMessageStore((state) => state.mode);
  const resetAction = useActionMessageStore((state) => state.resetAll);
  const resetSearch = useMessageSearchStore((state) => state.resetSearch);

  const isNewChat = !!chatDetails?.isMockChat;
  const targetUser = getTargetUser(chatDetails, user?._id!);

  useEffect(() => {
    if (mode === "forward") return;
    else resetAction();

    resetSearch();
  }, [slug]);

  if (isLoading && !chatDetails) {
    return <div className="flex-1 h-full bg-background" />;
  }

  if (!chatDetails) {
    return (
      <div className="flex-1 h-full bg-background flex items-center justify-center text-muted-foreground">
        Not found User or chat
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full h-dvh overflow-hidden lg:container lg:w-4/5 lg:mx-auto">
      <ChatHeader chat={chatDetails} />

      <div className="flex-1 min-h-0 overflow-hidden relative z-0">
        {isNewChat ? (
          <div className="flex flex-col items-center h-full justify-center text-muted-foreground animate-fade-in">
            <EmptyChatSvg />

            <span className="font-semibold mt-10">
              No messages yet. Send your first message to start the conversation
            </span>
          </div>
        ) : (
          <MessageList chatId={chatDetails._id} isGroup={chatDetails.isGroup} />
        )}
      </div>

      <ChatFooter
        chatId={chatDetails._id}
        isNewChat={isNewChat}
        targetUserId={targetUser?._id || ""}
      />

      {isForwardOpen && <ForwardModal />}
      {isDeleteOpen && <DeleteModal chatId={chatDetails._id} />}
      {isUploadOpen && (
        <UploadModal
          chatId={chatDetails._id}
          isNewChat={isNewChat}
          targetUserId={targetUser?._id || ""}
        />
      )}
    </div>
  );
};

export default ChatPage;
