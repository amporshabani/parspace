import { type RequestOtpBody, RequestOtpSchema } from "@/features/auth/schemas/auth.schema";
import { LoadingButton } from "@/shared/components/common/LoadingButton";
import TextField from "@/shared/components/common/TextField";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { OTP_EXPIRY_TIME_SECONDS } from "../constants";
import { useRequestOtpMutation } from "../hooks/useRequestOtpMutation";
import { useAuthTempStore } from "../store/useAuthTempStore";

const RequestOtp = () => {
  const navigate = useNavigate();

  const email = useAuthTempStore((state) => state.email);
  const setEmailSent = useAuthTempStore((state) => state.setEmailSent);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RequestOtpBody>({
    resolver: zodResolver(RequestOtpSchema),
    defaultValues: { email },
  });
  const { mutate, isPending } = useRequestOtpMutation();

  const onSubmit = (data: RequestOtpBody) => {
    mutate(data, {
      onSuccess: ({ message }) => {
        setEmailSent(data.email, OTP_EXPIRY_TIME_SECONDS);
        toast.success(message);
        navigate("/auth/verify");
      },
      onError: ({ message }) => {
        toast.error(message);
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold text-foreground">Sign in</h2>
        <p className="text-sm text-muted-foreground">
          Enter your email and we'll send you a one-time code.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <TextField
          name="email"
          register={register}
          label="Email"
          placeholder="example@gmail.com"
          LeftIcon={Mail}
          placeholderPosition="text-left"
          dir="ltr"
          error={errors.email?.message}
        />
        <LoadingButton loading={isPending} type="submit" className="w-full rounded-sm">
          Continue
        </LoadingButton>
      </form>
    </div>
  );
};

export default RequestOtp;
