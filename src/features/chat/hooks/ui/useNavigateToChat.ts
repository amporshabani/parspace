import { useNavigate } from "react-router";
import { useGetUserChats } from "../queries/useGetUserChats";

export const useNavigateToChat = () => {
  const navigate = useNavigate();
  const { data: chats = [] } = useGetUserChats();

  const navigateToChat = (userId: string) => {
    const existingChat = chats.find((c) => !c.isGroup && c.members.some((m) => m._id === userId));
    navigate(existingChat ? `/a/${existingChat.slug}` : `/a/${userId}`);
  };

  return navigateToChat;
};
