
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { useDeleteMessagesMutation } from "../../hooks/mutations/useDeleteMessagesMutation";
import { useActionMessageStore } from "@/features/message/store/useActionMessageStore";
import { useOverlayStore } from "@/shared/store/useOverlayStore";

interface DeleteModalProps {
  chatId: string | undefined;
}

const DeleteModal = ({ chatId }: DeleteModalProps) => {
  const isDeleteOpen = useOverlayStore((state) => state.isDeleteOpen);
  const setDeleteOpen = useOverlayStore((state) => state.setDeleteOpen);
  const menuTargetMessage = useActionMessageStore((state) => state.menuTargetMessage);
  const selectedMessages = useActionMessageStore((state) => state.selectedMessages);
  const resetAll = useActionMessageStore((state) => state.resetAll);

  const { mutate, isPending } = useDeleteMessagesMutation();
  const isSelected = selectedMessages.length > 0;

  const handleDelete = () => {
    if (!chatId) return;

    const messageIds = isSelected 
      ? selectedMessages.map((msg) => msg._id) 
      : menuTargetMessage ? [menuTargetMessage._id] : [];

      if (messageIds.length === 0) return;


    mutate({
      chatId,
      messageIds,
    }, {
      onSuccess: () => {
        setDeleteOpen(false);
        resetAll(); 
      }
    });
  };

  return (
    <Dialog onOpenChange={setDeleteOpen} open={isDeleteOpen}>
      <DialogContent className="sm:max-w-105">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold">Delete Message</DialogTitle>
          <DialogDescription className="text-xs pt-1">
            {isSelected 
              ? `Are you sure you want to delete these ${selectedMessages.length} selected messages? This action cannot be undone.`
              : "Are you sure you want to delete this message? This action cannot be undone."
            }
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:gap-0">
          <DialogClose asChild>
            <Button type="button" variant="ghost" size="sm" className="text-xs">Cancel</Button>
          </DialogClose>
          <Button 
            variant="destructive" 
            size="sm" 
            className="text-xs" 
            onClick={handleDelete}
            disabled={isPending}
          >
            {isPending ? "Deleting..." : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteModal;