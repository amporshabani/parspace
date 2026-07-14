"use client";
import { OTP_EXPIRY_TIME_SECONDS } from "@/features/auth/constants";
import { useRequestOtpMutation } from "@/features/auth/hooks/useRequestOtpMutation";
import { useAuthTempStore } from "@/features/auth/store/useAuthTempStore";
import { Button } from "@/shared/components/ui/button";
import { formatTime } from "@/shared/libs/date";
import { useEffect, useState } from "react";

const ResendOtp = () => {
  const email = useAuthTempStore((state) => state.email);
  const otpExpiresAt = useAuthTempStore((state) => state.otpExpiresAt);
  const setOtpExpiresAt = useAuthTempStore((state) => state.setOtpExpiresAt);
  const [timeLeft, setTimeLeft] = useState(0);
  const { mutate: resendOtp, isPending } = useRequestOtpMutation();

  useEffect(() => {
    const calc = () => {
      if (!otpExpiresAt) return 0;
      const diff = Math.round((otpExpiresAt - Date.now()) / 1000);
      return diff > 0 ? diff : 0;
    };

    setTimeLeft(calc());

    const interval = setInterval(() => {
      const t = calc();
      setTimeLeft(t);
      if (t <= 0) clearInterval(interval);
    }, 1000);

    return () => clearInterval(interval);
  }, [otpExpiresAt]);

  const handleResend = () => {
    if (timeLeft > 0 || !email) return;

    resendOtp(
      { email },
      {
        onSuccess: () => {
          const newExpiryTime = Date.now() + OTP_EXPIRY_TIME_SECONDS * 1000;
          setOtpExpiresAt(newExpiryTime);
        },
      },
    );
  };

  if (timeLeft > 0) {
    return (
      <p>
        Resend code in <span className="font-mono text-foreground">{formatTime(timeLeft)}</span>
      </p>
    );
  }

  return (
    <Button type="button" onClick={handleResend} variant={"link"} disabled={isPending}>
      {isPending ? "Sending..." : "Resend code"}
    </Button>
  );
};

export default ResendOtp;
