import { Avatar, AvatarFallback, AvatarImage } from "@/shared/components/ui/avatar";
import { getInitials } from "@/shared/libs/getInitials";
import { cn } from "@/shared/libs/utils";

interface CustomAvatarProps {
  src?: string;
  alt: string;
  fallback: string;
  color?: string;
  className?: string;
  isSelected?: boolean;
}

export const CustomAvatar = ({
  src,
  alt,
  fallback,
  color,
  className,
  isSelected,
}: CustomAvatarProps) => (
  <Avatar className={cn("h-12 w-12 border-none shrink-0", className)}>
    {src && <AvatarImage src={src} alt={alt} />}
    <AvatarFallback
      style={{ backgroundColor: color || "#6366f1" }}
      className={cn("text-sm font-medium", isSelected ? "text-primary" : "text-white")}
    >
      {getInitials(fallback)}
    </AvatarFallback>
  </Avatar>
);
