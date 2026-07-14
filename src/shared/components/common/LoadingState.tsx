import { Loader2 } from "lucide-react";
import { cn } from "@/shared/libs/utils";
import type { ReactNode } from "react";

interface LoadingStateProps {
  message?: string;
  className?: string;
  icon?: ReactNode;
}

export const LoadingState = ({ message, className, icon }: LoadingStateProps) => {
  return (
    <div
      className={cn(
        "p-4 text-xs text-foreground text-center flex flex-col items-center justify-center gap-3 h-full",
        className,
      )}
    >
      {icon ? icon : <Loader2 className="h-6 w-6 animate-spin text-primary" />}
      {message && <span className="font-medium  animate-pulse">{message}</span>}
    </div>
  );
};
