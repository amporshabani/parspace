import { useActionMessageStore } from "@/features/message/store/useActionMessageStore";
import { ImageUploader } from "@/shared/components/common/ImageUploader";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { uploadControllers } from "@/shared/constants";
import { useAuth } from "@/shared/hooks/global/useAuth";
import { useImageUpload } from "@/shared/hooks/utils/useImageUpload";
import { useOverlayStore } from "@/shared/store/useOverlayStore";
import { useState } from "react";
import { toast } from "sonner";
import { useCreateFirstMessageMutation } from "../../hooks/mutations/useCreateFirstMessageMutation";
import { useSendImageMessageMutation } from "../../hooks/mutations/useSendImageMessageMutation";


interface UploadModalProps {
  chatId: string | undefined;
  isNewChat?: boolean | undefined;
  targetUserId?: string | undefined;
}

const UploadModal = ({ chatId, isNewChat, targetUserId }: UploadModalProps) => {
  const { user } = useAuth();
  const activeMessage = useActionMessageStore((state) => state.activeMessage);
  const mode = useActionMessageStore((state) => state.mode);
  const setIsUploadOpen = useOverlayStore((state) => state.setIsUploadOpen);
  const isUploadOpen = useOverlayStore((state) => state.isUploadOpen);

  const [caption, setCaption] = useState<string>("");

  const { file: imageFile, preview: previewUrl, handleFileChange, removeFile } = useImageUpload();

  const { mutate: sendImage, isPending } = useSendImageMessageMutation(user!);
  const { mutate: sendFirstMessage } = useCreateFirstMessageMutation();

  const handleReset = () => {
    setCaption("");
    removeFile();
  };

  const handleSend = () => {
    if (!imageFile || (!chatId && !isNewChat)) return;

    const tempId = `temp-image-${Date.now()}`;
    const controller = new AbortController();
    uploadControllers.set(tempId, controller);
    setIsUploadOpen(false);

    const messagePayload = {
      chatId: chatId!,
      imageFile,
      text: caption,
      tempId,
      replyMessageId: mode === "reply" ? activeMessage?._id : undefined,
    };

    const mutationOptions = {
      onSuccess: () => {
        handleReset();
      },
      onError: (err: any) => {
        console.error(err);
        toast.error("ارسال تصویر با خطا مواجه شد.");
        uploadControllers.delete(tempId);
      },
    };

    if (isNewChat && targetUserId) {
      sendFirstMessage(
        {
          ...messagePayload,
          targetUserId,
          type: "image",
        },
        mutationOptions,
      );
    } else {
      sendImage(messagePayload, mutationOptions);
    }
  };

  return (
    <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
      <DialogContent className="sm:max-w-106.25">
        <DialogHeader>
          <DialogTitle>Send Image</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col items-center gap-4 my-2">
      
          <ImageUploader
            preview={previewUrl}
            onChange={handleFileChange}
            onRemove={removeFile}
            disabled={isPending}
            isCircle={false}
          />

          <Input
            type="text"
            placeholder="Add a caption..."
            className="w-full text-left"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            disabled={isPending}
          />
        </div>

        <DialogFooter className="flex sm:justify-end gap-2">
          <DialogClose asChild>
            <Button id="close-upload-modal" type="button" variant="ghost" onClick={handleReset}>
              Cancel
            </Button>
          </DialogClose>
          <Button onClick={handleSend} disabled={!imageFile || isPending} className="min-w-[80px]">
            Send
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default UploadModal;