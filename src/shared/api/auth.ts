import { type ApiResponse, type IUser } from "../types";
import { api } from "./axios";

export const getMeApi = async () => {
  const response = await api.get<ApiResponse<IUser>>("/auth/logged-in");
  return response.data;
};
