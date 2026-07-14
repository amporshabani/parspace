import { OTP_EXPIRY_TIME_SECONDS } from "@/features/auth/constants";
import { create } from "zustand";

interface AuthTempState {
  email: string;
  isEmailSent: boolean;
  isNewUser: boolean;
  otpExpiresAt: number | null;

  setOtpExpiresAt: (expiresAt: number) => void;
  setEmailSent: (email: string, seconds: number) => void;
  setNewUserStatus: (isNew: boolean) => void;
  reset: () => void;
}

const initialState = {
  email: "",
  isEmailSent: false,
  isNewUser: false,
  otpExpiresAt: null,
};

export const useAuthTempStore = create<AuthTempState>((set) => ({
  ...initialState,

  setEmailSent: (email, seconds = OTP_EXPIRY_TIME_SECONDS) => {
    const expiresAt = Date.now() + seconds * 1000;
    set({ email, isEmailSent: true, otpExpiresAt: expiresAt });
  },
  setOtpExpiresAt: (seconds) => set({ otpExpiresAt: Date.now() + seconds * 1000 }),
  setNewUserStatus: (isNew) => set({ isNewUser: isNew }),

  reset: () => set(initialState),
}));
