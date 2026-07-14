import { useEffect } from "react";
import { socket } from "../../constants";
import { useAuth } from "./useAuth";

export const useSocketInit = () => {
  const { user } = useAuth();

  useEffect(() => {
    if (!user?._id) {
      if (socket.connected) socket.disconnect();
      return;
    }

    if (!socket.connected) socket.connect();

    socket.on("connect", () => console.log("⚡ [Socket] Connected successfully."));
    socket.on("disconnect", (reason) => console.log(`🔌 Disconnected: ${reason}`));

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.disconnect();
    };
  }, [user?._id]);
};
