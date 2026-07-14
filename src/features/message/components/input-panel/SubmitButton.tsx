import { Button } from "@/shared/components/ui/button";
import { Mic, Pen, Send } from "lucide-react";

interface SubmitButtonProps {
  isEditorEmpty: boolean;
  mode: string;
  isPending: boolean;
  setIsRecording: (recording: boolean) => void;
  handleSendMessage: () => void;
  handleEditMessage: () => void;
  handleForwardMessage: () => void;
}

const SubmitButton = ({
  isEditorEmpty,
  mode,
  isPending,
  setIsRecording,
  handleSendMessage,
  handleEditMessage,
  handleForwardMessage,
}: SubmitButtonProps) => {
  const isVoiceMode = isEditorEmpty && mode !== "forward";

  if (isVoiceMode) {
    return (
      <Button
        onClick={() => setIsRecording(true)}
        size="icon"
        className="shrink-0 rounded-full"
        disabled={isPending}
      >
        <Mic className="h-5 w-5" />
      </Button>
    );
  }

  const handleClick = () => {
    if (mode === "edit") return handleEditMessage();
    if (mode === "forward") return handleForwardMessage();
    return handleSendMessage();
  };

  return (
    <>
      <Button
        onClick={handleClick}
        size="icon"
        className="rounded-full"
        disabled={isPending}
      >
        {mode === "edit" ? <Pen className="h-4 w-4" /> : <Send className="h-4 w-4" />}
      </Button>
    </>
  );
};


export default SubmitButton;
