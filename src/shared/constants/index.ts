import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL;

export const socket = io(SOCKET_URL, {
  autoConnect: false,
  withCredentials: true,
});

export const uploadControllers = new Map<string, AbortController>();

export const NOTIFICATION_MESSAGES = {
  groupInfo: "Group details and chat info will be available soon!",
  profileManagement: "User profile viewing and editing features will be available soon!",
  imageViwer: "Image preview and zoom features will be available soon!",
};
