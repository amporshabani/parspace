import { useState, lazy, Suspense } from "react";
import { useShallow } from "zustand/react/shallow";
import { useEditor } from "@/features/message/hooks/ui/useEditor";
import { useActionMessageStore } from "@/features/message/store/useActionMessageStore";
import { useMessageSearchStore } from "../../store/useMessageSearchStore";
import { useOverlayStore } from "@/shared/store/useOverlayStore";
import { useChatFooterActions } from "../../hooks/ui/useChatFooterAction";

import AudioRecorder from "./AudioRecorder";
import BoxStatus from "./BoxStatus";
import SelectedFooter from "./SelectedFooter";
import SearchFooter from "../search/SearchFooter";
import { Button } from "@/shared/components/ui/button";
import { ImageIcon } from "lucide-react";
import { EmojiButton } from "./EmojiButton";
import SubmitButton from "./SubmitButton";

const EmojiPicker = lazy(() => import("./EmojiPicker"));

interface ChatFooterProps {
  chatId: string | undefined;
  isNewChat: boolean;
  targetUserId: string | undefined;
}

const ChatFooter = ({ chatId, isNewChat, targetUserId }: ChatFooterProps) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isMobileEmojiOpen, setIsMobileEmojiOpen] = useState(false);

  const setIsUploadOpen = useOverlayStore((state) => state.setIsUploadOpen);
  const isSearching = useMessageSearchStore((state) => state.isSearching);
  const searchQuery = useMessageSearchStore((state) => state.searchQuery);
  const isSearchActive = isSearching && searchQuery.trim().length >= 2;

  const { modeFromStore, activeMessage } = useActionMessageStore(
    useShallow((state) => ({
      modeFromStore: state.mode,
      activeMessage: state.activeMessage,
    })),
  );

  const {
    editorRef,
    isEditorEmpty,
    setIsEditorEmpty,
    handleInput,
    handleEmojiSelect,
    clearEditor,
    checkShouldCloseEmoji,
    handleMobileEmojiSelect,
    handlePaste,
    handleKeyDown: handleEditorKeyDown,
  } = useEditor(modeFromStore, activeMessage);

  const {
    mode,
    isSelected,
    isPending,
    handleSendMessage,
    handleSendVoice,
    handleEditMessage,
    handleForwardMessage,
    handleKeyDown,
  } = useChatFooterActions({
    chatId: chatId!,
    editorRef,
    clearEditor,
    setIsEditorEmpty,
    setIsRecording,
    isNewChat,
    targetUserId,
  });

  if (isSelected && mode !== "forward") {
    return <SelectedFooter />;
  }

  return (
    <div className="relative flex flex-col w-full max-w-[100vw] bg-card/60 shrink-0 z-10 box-border overflow-x-hidden rounded h-fit">
      <BoxStatus />
      <SearchFooter chatId={chatId!} />

      <div
        className={`items-end w-full gap-2 p-2 sm:p-3 box-border ${isSearchActive ? "hidden sm:flex" : "flex"}`}
      >
        {isRecording ? (
          <div className="relative h-12 w-full flex-1">
            <AudioRecorder onCancel={() => setIsRecording(false)} onSend={handleSendVoice} />
          </div>
        ) : (
          <>
            <div className="flex-1 min-w-0 relative">
              <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                onInput={handleInput}
                onKeyDown={(e) => {
                  handleKeyDown(e);
                  handleEditorKeyDown(e);
                }}
                onClick={() => setIsMobileEmojiOpen(false)}
                onFocus={() => checkShouldCloseEmoji() && setIsMobileEmojiOpen(false)}
                onPaste={handlePaste}
                data-placeholder="Write your message..."
                inputMode={isMobileEmojiOpen ? "none" : "text"}
                className="select-text w-full pl-10 min-h-9.5 max-h-30 overflow-y-auto overflow-x-hidden border border-input rounded-sm p-1.5 px-3 bg-muted text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 focus:border-primary/50 empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground before:pointer-events-none transition-all custom-scrollbar whitespace-pre-wrap wrap-break-word [word-break:break-word]"
              />

              <EmojiButton
                isMobileEmojiOpen={isMobileEmojiOpen}
                setIsMobileEmojiOpen={setIsMobileEmojiOpen}
                handleEmojiSelect={handleEmojiSelect}
              />
            </div>

            <div className="shrink-0">
              <Button
                type="button"
                size="icon-lg"
                variant="ghost"
                onClick={() => setIsUploadOpen(true)}
              >
                <ImageIcon className="h-5 w-5" />
              </Button>
              <SubmitButton
                isEditorEmpty={isEditorEmpty}
                mode={mode}
                isPending={isPending}
                setIsRecording={setIsRecording}
                handleSendMessage={handleSendMessage}
                handleEditMessage={handleEditMessage}
                handleForwardMessage={handleForwardMessage}
              />
            </div>
          </>
        )}
      </div>

      {isMobileEmojiOpen && !isSearchActive && (
        <div className="block sm:hidden w-full overflow-hidden border-t">
          <Suspense
            fallback={
              <div className="h-40 flex items-center justify-center text-xs text-muted-foreground">
                Loading...
              </div>
            }
          >
            <EmojiPicker
              isInline
              isInlineOpen={isMobileEmojiOpen}
              onEmojiSelect={handleMobileEmojiSelect}
            />
          </Suspense>
        </div>
      )}
    </div>
  );
};

export default ChatFooter;
