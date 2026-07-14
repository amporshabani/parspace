import { requiredString } from "@/shared/libs/requiredString";
import z from "zod";

export const RequestOtpSchema = z.object({
  email: requiredString("ایمیل الزامی است", "email"),
});

export const VerifyOtpSchema = z.object({
  email: requiredString("ایمیل الزامی است", "email"),
  otp: requiredString("کد تایید الزامی است", "string"),
});

export const CreateProfileSchema = z.object({
  firstName: requiredString("نام الزامی است", "string"),
  lastName: z.string().optional(),
  email: requiredString("ایمیل الزامی است", "email"),
  avatar: z.any().optional(),
});

export type RequestOtpBody = z.infer<typeof RequestOtpSchema>;
export type VerifyOtpBody = z.infer<typeof VerifyOtpSchema>;
export type CreateProfileBody = z.infer<typeof CreateProfileSchema>;
