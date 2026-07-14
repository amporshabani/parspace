import type { RequestOtpBody, VerifyOtpBody } from "@/features/auth/schemas/auth.schema";
import { api } from "@/shared/api/axios";

export const requestOtpApi = async (data: RequestOtpBody) => {
  const response = await api.post("/auth/otp", data);
  return response.data;
};

export const verifyOtpApi = async (data: VerifyOtpBody) => {
  const response = await api.post("/auth/verify-otp", data);
  return response.data;
};

export const createProfileApi = async (formData: FormData) => {
  const response = await api.post("/auth/create-profile", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};
