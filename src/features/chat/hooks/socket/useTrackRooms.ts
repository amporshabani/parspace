import { useEffect } from "react";
import { socket } from "@/shared/constants";
import { useGetUserChats } from "../queries/useGetUserChats";

export const useTrackRooms = () => {
  const { data: chats = [] } = useGetUserChats();

  const chatIdsString = chats.map((c: any) => c._id).join(",");

  useEffect(() => {
    if (chats.length === 0) return;

    chats.forEach((chat: any) => socket.emit("chat:join", chat._id));

    return () => {
      chats.forEach((chat: any) => socket.emit("chat:leave", chat._id));
    };
  }, [chatIdsString]);
};
