import { useOverlayStore } from "@/shared/store/useOverlayStore";
import { useActionMessageStore } from "@/features/message/store/useActionMessageStore";
import { Button } from "@/shared/components/ui/button";
import { Copy, Forward, Trash2, X } from "lucide-react";

const SelectedFooter = () => {
  const setForwardOpen = useOverlayStore((state) => state.setForwardOpen);
  const setDeleteOpen = useOverlayStore((state) => state.setDeleteOpen);
  const selectedMessages = useActionMessageStore((state) => state.selectedMessages);
  const reset = useActionMessageStore((state) => state.resetAll);
  const copy = useActionMessageStore((state) => state.copy);

  const withClose = (fn: () => void) => {
    fn();
    reset();
  };

  return (
    <div className="flex w-full items-center justify-between bg-card border-t shrink-0 lg:container lg:mx-auto p-4 rounded">
      <div className="flex items-center gap-2">
        <Button size={"icon-lg"} variant={"ghost"} onClick={reset}>
        <X />
      </Button>
      <span>{selectedMessages.length} messages selected</span>
      </div>

      <div className="flex items-center gap-2">
        <Button variant={"ghost"} size={"icon-lg"} onClick={() => setForwardOpen(true)}>
          <Forward />
        </Button>
        <Button variant={"ghost"} size={"icon-lg"} onClick={() => withClose(copy)}>
          <Copy />
        </Button>
        <Button variant={"destructive"} size={"icon-lg"} onClick={() => setDeleteOpen(true)}>
          <Trash2 />
        </Button>
      </div>
    </div>
  );
};

export default SelectedFooter;
