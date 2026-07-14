import { Button } from "@/shared/components/ui/button";
import { Smile } from "lucide-react";
import { lazy, Suspense } from "react";

const EmojiPicker = lazy(() => import("./EmojiPicker"));

interface EmojiButtonProps {
  isMobileEmojiOpen: boolean;
  setIsMobileEmojiOpen: (open: boolean) => void;
  handleEmojiSelect: (emoji: any) => void;
}

export const EmojiButton = ({
  isMobileEmojiOpen,
  setIsMobileEmojiOpen,
  handleEmojiSelect,
}: EmojiButtonProps) => {
  return (
    <div className="flex items-center gap-1 shrink-0 absolute top-0">
      <div className="hidden sm:flex">
        <Suspense fallback={<div className="h-4 w-4 animate-pulse bg-muted rounded-full" />}>
          <EmojiPicker onEmojiSelect={handleEmojiSelect} />
        </Suspense>
      </div>
      <Button
        type="button"
        size="icon-lg"
        variant="ghost"
        onClick={() => setIsMobileEmojiOpen(!isMobileEmojiOpen)}
        className="flex sm:hidden"
      >
        <Smile className="h-5 w-5" />
      </Button>
    </div>
  );
};

export default EmojiButton;
