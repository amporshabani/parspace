import { useNavigateToChat } from "@/features/chat/hooks/ui/useNavigateToChat";
import { CustomAvatar } from "@/shared/components/common/CustomAvatar";
import { formatMessageTime } from "@/shared/libs/date";
import type { IUser } from "@/shared/types";
interface UserItemProps {
  user: IUser;
  onClick?: () => void;
  leftElement?: React.ReactNode;
}

const UserItem = ({ user, onClick, leftElement }: UserItemProps) => {
  const navigateToChat = useNavigateToChat();

  const fullName = `${user.firstName || ""} ${user.lastName || ""}`.trim();

  return (
    <div
      onClick={onClick || (() => navigateToChat(user._id))}
      className="w-full flex items-center gap-3 p-2.5 rounded-xl cursor-pointer transition-all hover:bg-muted/60 active:scale-[0.98] group"
    >
      {leftElement}

      <div className="relative">
        <CustomAvatar
          src={user.avatar}
          alt={fullName}
          fallback={fullName}
          color={user.avatarColor}
          className="h-11 w-11"
        />
        {user.isOnline && (
          <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 border-2 border-background" />
        )}
      </div>

      <div className="flex flex-col flex-1 min-w-0">
        <span className="font-medium text-sm truncate group-hover:text-primary">{fullName}</span>
        <span className="text-[11px] text-muted-foreground">
          {user.isOnline ? "Online" : `Last seen: ${formatMessageTime(user.lastSeen)}`}
        </span>
      </div>
    </div>
  );
};

export default UserItem;
