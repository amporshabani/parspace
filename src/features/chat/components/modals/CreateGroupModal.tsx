import { ImageUploader } from "@/shared/components/common/ImageUploader";
import { Button } from "@/shared/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { useImageUpload } from "@/shared/hooks/utils/useImageUpload";
import { useOverlayStore } from "@/shared/store/useOverlayStore";
import { Loader2, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { UserBadge } from "../parts/UserBadge";
import { useCreateGroupMutation } from "../../hooks/mutations/useCreateGroupMutation";

interface CreateGroupModalProps {
  selectedUsers: any[];
  onRemoveUser?: (userId: string) => void;
  handleBackToChats: () => void;
}

const CreateGroupModal = ({
  selectedUsers,
  onRemoveUser,
  handleBackToChats,
}: CreateGroupModalProps) => {
  const { isCreateGroupOpen, setCreateGroupOpen } = useOverlayStore();
  const { file, preview, handleFileChange, removeFile } = useImageUpload();
  const [groupName, setGroupName] = useState("");

  const { mutate: createGroup, isPending } = useCreateGroupMutation();

  useEffect(() => {
    if (!selectedUsers.length) setCreateGroupOpen(false);
  }, [selectedUsers]);

  const handleCreateGroup = () => {
    if (!groupName.trim() || selectedUsers.length === 0) return;

    createGroup(
      {
        name: groupName,
        members: selectedUsers.map((u) => u._id),
        imageFile: file,
      },
      {
        onSuccess: () => {
          setGroupName("");
          removeFile();
          setCreateGroupOpen(false);
          handleBackToChats();
        },
      },
    );
  };

  return (
    <Dialog open={isCreateGroupOpen} onOpenChange={setCreateGroupOpen}>
      <DialogContent className="sm:max-w-[420px] p-6 gap-6 bg-card border border-border/60 shadow-xl rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" /> Create New Group
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-5 items-center w-full">
          <ImageUploader
            preview={preview}
            onChange={handleFileChange}
            onRemove={removeFile}
            disabled={isPending}
          />

          <Input
            value={groupName}
            disabled={isPending}
            onChange={(e) => setGroupName(e.target.value)}
            placeholder="Group Name"
            className="bg-muted/40 border-none"
          />

          {selectedUsers.length > 0 && (
            <div className="w-full border-t pt-4">
              <span className="text-xs font-medium text-muted-foreground mb-2 block">
                Members ({selectedUsers.length})
              </span>
              <div className="flex items-center gap-2.5 overflow-x-auto pb-2">
                {selectedUsers.map((user) => (
                  <UserBadge
                    user={user}
                    key={user._id}
                    onRemove={() => onRemoveUser?.(user._id!)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t pt-4">
          <Button variant="ghost" disabled={isPending} onClick={() => setCreateGroupOpen(false)}>
            Cancel
          </Button>
          <Button
            disabled={!groupName.trim() || selectedUsers.length === 0 || isPending}
            onClick={handleCreateGroup}
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating...
              </>
            ) : (
              "Create Group"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CreateGroupModal;
