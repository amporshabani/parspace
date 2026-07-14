import { Sidebar } from "@/features/chat";
import Wallpaper from "@/shared/components/graphics/Wallpaper";
import { useSocketInit } from "@/shared/hooks/global/useSocketInit";
import { cn } from "@/shared/libs/utils";
import { useOverlayStore } from "@/shared/store/useOverlayStore";
import { Outlet, useParams } from "react-router";

const ChatLayout = () => {
  useSocketInit();
  const { slug } = useParams<{ slug?: string }>();
  const isSidebarOpen = useOverlayStore((state) => state.isSidebarOpen);
  const setSidebarOpen = useOverlayStore((state) => state.setSidebarOpen);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background text-foreground antialiased">
      <Wallpaper patternSize={300} />
      <div
        className={cn(
          "w-full md:w-90 lg:w-100 shrink-0 h-full",
          slug ? (isSidebarOpen ? "flex" : "hidden lg:flex") : "flex",
        )}
      >
        <Sidebar />
      </div>

      <div
        className={cn(
          "h-full flex-1 relative",
          !slug ? "hidden md:flex" : isSidebarOpen ? "hidden md:flex" : "flex",
        )}
        onClick={() => setSidebarOpen(false)}
      >
        <Outlet />
      </div>
    </div>
  );
};

export default ChatLayout;
