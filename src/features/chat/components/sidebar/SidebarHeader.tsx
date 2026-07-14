import { useAuth } from "@/shared/hooks/global/useAuth";
import { ChatSearchInput } from "./ChatSearchInput";
import { UserBadge } from "../parts/UserBadge";
import ThemeToggle from "@/shared/components/common/ThemeToggle";
const SidebarHeader = () => {
  const { user } = useAuth();

  return (
    <div className="p-4 border-b flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <UserBadge user={user!} />
        <ThemeToggle />
      </div>
      <ChatSearchInput />
    </div>
  );
};

export default SidebarHeader;
