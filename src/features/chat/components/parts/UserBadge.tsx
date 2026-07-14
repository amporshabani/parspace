import { Button } from "@/shared/components/ui/button";
import { CustomAvatar } from "@/shared/components/common/CustomAvatar";
import { NOTIFICATION_MESSAGES } from "@/shared/constants";
import type { IUser } from "@/shared/types";
import { X } from "lucide-react";
import { toast } from "sonner";

interface UserBadgeProps {
  user: IUser;
  onRemove?: () => void;
}

export const UserBadge = ({ user, onRemove }: UserBadgeProps) => (
  <div
    className="flex items-center gap-3 cursor-pointer"
    onClick={() => toast.info(NOTIFICATION_MESSAGES.profileManagement)}
  >
    <CustomAvatar
      src={user?.avatar}
      alt={user?.firstName}
      fallback={`${user?.firstName?.[0]}${user?.lastName?.[0]}`.toUpperCase()}
      color={user?.avatarColor}
      className="h-9 w-9"
    />
    <span className="font-medium text-sm truncate max-w-[180px]">
      {user?.firstName} {user?.lastName}
    </span>
    {onRemove && (
      <Button
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        variant={"ghost"}
        size={"icon-xs"}
      >
        <X />
      </Button>
    )}
  </div>
);
