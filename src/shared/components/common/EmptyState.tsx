import type { ReactNode } from "react";

interface EmptyStateProps {
  icon: ReactNode;
  message: string;
}

export const EmptyState = ({ icon, message }: EmptyStateProps) => {
  return (
    <div className="p-4 text-xs text-muted-foreground text-center flex flex-col justify-center items-center h-full">
      {icon}
      <span className="font-semibold mt-10 text-center">{message}</span>
    </div>
  );
};
