import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { Button } from "../ui/button";
import { Loader2 } from "lucide-react";

interface LoadingButtonProps extends ComponentPropsWithoutRef<typeof Button> {
  loading?: boolean;
  spinnerPosition?: "start" | "end" | "center";
  children: ReactNode;
}

export const LoadingButton = ({
  loading,
  spinnerPosition = "end",
  children,
  ...props
}: LoadingButtonProps) => {
  return (
    <Button disabled={loading} {...props}>
      {spinnerPosition === "start" && loading && <Loader2 size={18} className="animate-spin" />}

      {!loading || spinnerPosition !== "center" ? children : null}

      {spinnerPosition === "end" && loading && <Loader2 size={18} className="animate-spin" />}

      {spinnerPosition === "center" && loading && (
        <span className="absolute inset-0 flex items-center justify-center">
          <Loader2 size={18} className="animate-spin" />
        </span>
      )}
    </Button>
  );
};