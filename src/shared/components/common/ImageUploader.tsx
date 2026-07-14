import { cn } from "@/shared/libs/utils";
import { Camera, X } from "lucide-react";
import { type ChangeEvent } from "react";

interface Props {
  preview: string | null;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
  disabled?: boolean;
  isCircle?: boolean;
}

export const ImageUploader = ({
  preview,
  onChange,
  onRemove,
  disabled,
  isCircle = true,
}: Props) => (
  <div
    className={cn(
      "relative group transition-all duration-200",
      isCircle ? "w-24 h-24" : "w-full h-48 sm:h-56",
    )}
  >
    <label
      className={cn(
        "flex flex-col items-center justify-center w-full h-full border-2 border-dashed cursor-pointer overflow-hidden bg-muted/5",
        isCircle ? "rounded-full" : "rounded-md",
        preview ? "border-primary" : "border-muted-foreground/30",
      )}
    >
      {preview ? (
        <img
          src={preview}
          className={cn("w-full h-full", isCircle && "object-cover")}
          alt="Preview"
        />
      ) : (
        <div className="flex flex-col items-center gap-2 text-muted-foreground text-xs p-4">
          <Camera className={cn("text-muted-foreground/70", isCircle ? "h-5 w-5" : "h-7 w-7")} />
          <span className={isCircle ? "text-[10px]" : "text-xs font-medium"}>Add Photo</span>
        </div>
      )}
      <input
        type="file"
        accept="image/*"
        className="hidden"
        disabled={disabled}
        onChange={onChange}
      />
    </label>

    {preview && !disabled && (
      <button
        onClick={onRemove}
        type="button"
        className={cn(
          "absolute p-1 bg-destructive text-white rounded-full shadow-md hover:bg-destructive/95 transition-colors",
          isCircle ? "-top-1 -right-1" : "top-2 right-2",
        )}
      >
        <X className="h-3 w-3" />
      </button>
    )}
  </div>
);
