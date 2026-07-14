import { VerifyOtpSchema, type VerifyOtpBody } from "@/features/auth/schemas/auth.schema";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/shared/components/ui/input-otp";
import { LoadingButton } from "@/shared/components/common/LoadingButton";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import { useVerifyOtpMutation } from "../hooks/useVerifyOtpMutation";
import { useAuthTempStore } from "../store/useAuthTempStore";
import ResendOtp from "./ResendOtp";

const VerifyOtp = () => {
  const setNewUserStatus = useAuthTempStore((state) => state.setNewUserStatus);
  const email = useAuthTempStore((state) => state.email);
  const navigate = useNavigate();

  useEffect(() => {
    if (!email) navigate("/auth/login");
  }, [navigate, email]);

  const {
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<VerifyOtpBody>({
    defaultValues: { otp: "", email },
    resolver: zodResolver(VerifyOtpSchema),
  });
  const { mutate: verifyOtp, isPending } = useVerifyOtpMutation();

  const onSubmit = (data: VerifyOtpBody) => {
    verifyOtp(data, {
      onSuccess: ({ message, data }) => {
        toast.success(message);
        if (data?.isNew) {
          setNewUserStatus(data?.isNew);
          navigate("/auth/create-profile", { replace: true });
          return;
        }
        navigate("/", { replace: true });
      },
      onError: (error) => toast.error(error.message),
    });
  };

  return (
    <div className="w-full space-y-6">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold text-foreground">Enter the code</h2>
        <p className="text-sm text-muted-foreground">
          We sent a 6-digit code to <span className="font-mono text-foreground">{email}</span>
        </p>
        <Link
          to="/auth/login"
          className="inline-block text-sm text-primary hover:underline underline-offset-4"
        >
          Edit email
        </Link>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="flex flex-col items-center gap-2">
          <Controller
            control={control}
            name="otp"
            render={({ field }) => (
              <InputOTP maxLength={6} value={field.value} onChange={field.onChange}>
                <InputOTPGroup dir="ltr" className="gap-2">
                  {Array.from({ length: 6 }).map((_, index) => (
                    <InputOTPSlot
                      key={index}
                      index={index}
                      className="h-12 w-10 sm:w-11 rounded-sm border-input text-lg font-semibold bg-transparent focus:ring-2 focus:ring-ring"
                    />
                  ))}
                </InputOTPGroup>
              </InputOTP>
            )}
          />
          {errors.otp && (
            <p className="text-xs font-medium text-destructive">{errors.otp.message}</p>
          )}
        </div>

        <LoadingButton type="submit" loading={isPending} className="w-full rounded-sm" size={"lg"}>
          Verify & continue
        </LoadingButton>

        <div className="text-center text-sm text-muted-foreground">
          <ResendOtp />
        </div>
      </form>
    </div>
  );
};

export default VerifyOtp;
