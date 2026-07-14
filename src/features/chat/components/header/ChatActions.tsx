import { useAddContact } from "@/features/contact";
import { SearchBox } from "@/features/message";
import { Button } from "@/shared/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/shared/components/ui/popover";
import { EllipsisVertical, Search, UserPlus } from "lucide-react";

import type { IUser } from "@/shared/types";
import { toast } from "sonner";

interface ChatActionsProps {
  chatId: string;
  isSearching: boolean;
  onToggleSearch: () => void;
  targetUser: IUser | null;
}

export const ChatActions = ({
  chatId,
  isSearching,
  onToggleSearch,
  targetUser,
}: ChatActionsProps) => {
  const { mutate: mutateAddContact } = useAddContact();

  const handleAddContact = () => {
    mutateAddContact(
      { contactId: targetUser?._id as string },
      {
        onSuccess: () => {
          toast.success("Contact added successfully");
        },
        onError: (error) => {
          toast.error(error.message);
        },
      },
    );
  };

  return (
    <div className={`flex items-center gap-2 ${isSearching ? "flex-1" : ""}`}>
      {isSearching ? (
        <SearchBox chatId={chatId} />
      ) : (
        <Button variant="ghost" size="icon" onClick={onToggleSearch}>
          <Search className="h-4 w-4" />
        </Button>
      )}
      <Popover>
        <PopoverTrigger>
          <EllipsisVertical className="h-4 w-4" />
        </PopoverTrigger>
        <PopoverContent align="end" className="w-40">
          <PopoverTitle
            className="flex items-center gap-2 cursor-pointer p-2 hover:bg-muted text-xs"
            onClick={handleAddContact}
          >
            <UserPlus className="h-4 w-4" /> Add to contact
          </PopoverTitle>
        </PopoverContent>
      </Popover>
    </div>
  );
};
