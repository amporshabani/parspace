import { EmptyState } from "@/shared/components/common/EmptyState";
import { LoadingState } from "@/shared/components/common/LoadingState";
import { Button } from "@/shared/components/ui/button";
import { Checkbox } from "@/shared/components/ui/checkbox";
import { Input } from "@/shared/components/ui/input";
import type { IUser } from "@/shared/types";
import { AlertCircle, ArrowLeft, Search, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { useGetUserContact } from "../hooks/useGetUserContact";
import UserItem from "./UserItem";
import { NoResultsSvg } from "@/shared/components/graphics/NoResultsSvg";

interface NewChatPanelProps {
  isGroupMode: boolean;
  setIsGroupMode: (val: boolean) => void;
  selectedUsers: IUser[];
  setSelectedUsers: React.Dispatch<React.SetStateAction<IUser[]>>;
  onBack: () => void;
  onOpenModal: () => void;
  activePanel: "chats" | "new-chat";
}

const NewChatPanel = ({
  isGroupMode,
  setIsGroupMode,
  selectedUsers,
  setSelectedUsers,
  onBack,
  onOpenModal,
  activePanel,
}: NewChatPanelProps) => {
  const [searchContact, setSearchContact] = useState("");
  const { data: response, isLoading, isError } = useGetUserContact();

  const contacts = response?.data || [];
  const filteredContacts = contacts.filter((c) =>
    `${c.firstName} ${c.lastName}`.toLowerCase().includes(searchContact.toLowerCase()),
  );

  const toggleUserSelection = (user: IUser) => {
    setSelectedUsers((prev) =>
      prev.some((u) => u._id === user._id)
        ? prev.filter((u) => u._id !== user._id)
        : [...prev, user],
    );
  };

  const handleBack = () => {
    if (isGroupMode) {
      setIsGroupMode(false);
      setSelectedUsers([]);
    } else {
      onBack();
    }
  };

  useEffect(() => {
    setSearchContact("");
  }, [activePanel]);

  return (
    <div className="flex flex-col h-full w-full p-4 gap-4 animate-in fade-in-50">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={handleBack} className="h-9 w-9 rounded-full">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-semibold tracking-tight">Contacts</h1>
      </div>

      <div className="relative w-full">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={searchContact}
          onChange={(e) => setSearchContact(e.target.value)}
          placeholder="Search contacts..."
          className="pl-9 w-full bg-muted/40 border-none rounded-sm"
        />
      </div>

      {!isGroupMode ? (
        <Button
          variant="outline"
          onClick={() => setIsGroupMode(true)}
          disabled={isLoading || contacts.length === 0}
          className="w-full gap-2 border-dashed"
        >
          <Users className="h-4 w-4" /> Create New Group
        </Button>
      ) : (
        <Button
          onClick={onOpenModal}
          disabled={selectedUsers.length === 0}
          className="w-full rounded-sm"
        >
          Next ({selectedUsers.length} selected)
        </Button>
      )}

      <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 flex flex-col gap-1">
        {isLoading ? (
          <LoadingState message="Loading contacts..." />
        ) : isError ? (
          <EmptyState
            icon={<AlertCircle className="h-8 w-8 text-destructive" />}
            message="Failed to load contacts."
          />
        ) : filteredContacts.length === 0 ? (
          <EmptyState
            icon={<NoResultsSvg size={80} />}
            message={searchContact ? "No contacts match your search." : "No contacts found."}
          />
        ) : (
          filteredContacts.map((contact) => (
            <UserItem
              key={contact._id}
              user={contact}
              onClick={isGroupMode ? () => toggleUserSelection(contact) : undefined}
              leftElement={
                isGroupMode && (
                  <Checkbox
                    checked={selectedUsers.some((u) => u._id === contact._id)}
                    className="rounded-[4px] pointer-events-none"
                  />
                )
              }
            />
          ))
        )}
      </div>
    </div>
  );
};

export default NewChatPanel;
