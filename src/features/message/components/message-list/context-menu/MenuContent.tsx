import { useAuth } from "@/shared/hooks/global/useAuth";
import { useOverlayStore } from "@/shared/store/useOverlayStore";
import type { IUser } from "@/shared/types";
import {
  ArrowLeft,
  ArrowRight,
  CheckSquare,
  Copy,
  Edit2,
  Forward,
  Reply,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { useActionMessageStore } from "../../../store/useActionMessageStore";
import type { IMessage } from "../../../types";

import MenuItem from "./MenuItem";

interface MenuContentProps {
  message: IMessage;
  isGroup: boolean;
  onClose: () => void;
}

const MenuContent = ({ message, isGroup, onClose }: MenuContentProps) => {
  const setReplyMode = useActionMessageStore((state) => state.setReplyMode);
  const setEditMode = useActionMessageStore((state) => state.setEditMode);
  const toggleSelect = useActionMessageStore((state) => state.toggleSelect);
  const setMenuTarget = useActionMessageStore((state) => state.setMenuTarget);
  const copy = useActionMessageStore((state) => state.copy);
  const setForwardOpen = useOverlayStore((state) => state.setForwardOpen);
  const setDeleteOpen = useOverlayStore((state) => state.setDeleteOpen);
  const [isSeenUser, setIsSeenUser] = useState(false);
  const { user } = useAuth();

  const isOwnMessage = user?._id === (message.sender as IUser)?._id;

  const withClose = (fn: () => void) => (e: React.MouseEvent) => {
    e.stopPropagation();
    fn();
    onClose();
  };

  const handleReply = () => setReplyMode(message);
  const handleEdit = () => setEditMode(message);
  const handleCopy = ()=>{
    setMenuTarget(message)
    copy()
  }
  

  if (isGroup && isSeenUser) {
    return (
      <div className="flex flex-col gap-0.5">
        <MenuItem
          icon={<ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />}
          label="Back"
          onClick={(e) => {
            e.stopPropagation();
            setIsSeenUser(false);
          }}
        />
        {Array.isArray(message.seenBy) &&
          typeof message.seenBy[0] === "object" &&
          (message.seenBy as IUser[])?.map((seenUser) => (
            <Link to={`/${seenUser._id}`} key={seenUser._id} onClick={onClose}>
              <div className="px-2 py-1.5 text-xs rounded-sm hover:bg-muted">
                {seenUser.firstName} {seenUser.lastName}
              </div>
            </Link>
          ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-0.5">
      {isGroup && (
        <MenuItem
          icon={<ArrowLeft className="h-3.5 w-3.5 text-muted-foreground" />}
          label="SeenUser"
          onClick={(e) => {
            e.stopPropagation();
            setIsSeenUser(true);
          }}
        />
      )}
      <MenuItem
        icon={<Reply className="h-3.5 w-3.5 text-muted-foreground" />}
        label="Reply"
        onClick={withClose(handleReply)}
      />
      {isOwnMessage && (
        <MenuItem
          icon={<Edit2 className="h-3.5 w-3.5 text-muted-foreground" />}
          label="Edit"
          onClick={withClose(handleEdit)}
        />
      )}
      <MenuItem
        icon={<Forward className="h-3.5 w-3.5 text-muted-foreground" />}
        label="Forward"
        onClick={withClose(() => {
          setMenuTarget(message);
          setForwardOpen(true);
        })}
      />
      <MenuItem
        icon={<Copy className="h-3.5 w-3.5 text-muted-foreground" />}
        label="Copy text"
        disabled={!message.text}
        onClick={withClose(handleCopy)}
      />
      <MenuItem
        icon={<CheckSquare className="h-3.5 w-3.5 text-muted-foreground" />}
        label="Select"
        onClick={withClose(() => toggleSelect(message))}
      />
      <div className="h-px bg-border my-1" />
      <MenuItem
        icon={<Trash2 className="h-3.5 w-3.5" />}
        label="Delete"
        destructive
        onClick={withClose(() => {
          setMenuTarget(message);
          setDeleteOpen(true);
        })}
      />
    </div>
  );
};

export default MenuContent;
