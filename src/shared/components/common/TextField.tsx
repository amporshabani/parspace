"use client";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { cn } from "@/shared/libs/utils";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

interface TextFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  name: string;
  placeholder: string;
  placeholderPosition?: "text-right" | "text-left";
  type?: "text" | "password" | "tel" | "number";
  LeftIcon?: any;
  RightIcon?: any;
  dir?: "ltr" | "rtl";
  label?: string;
  error?: string | undefined;
  register?: any;
}

const TextField = ({
  name,
  placeholder,
  RightIcon,
  LeftIcon,
  placeholderPosition = "text-right",
  type = "text",
  dir = "rtl",
  label,
  error,
  register,
  className,
  ...props
}: TextFieldProps) => {
  const [isShowPass, setIsShowPass] = useState(false);
  const isPassword = type === "password";
  const inputType = isPassword ? (isShowPass ? "text" : "password") : type;
  const registerProps = register && typeof register === "function" ? register(name) : register;

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <Label htmlFor={name} className="text-sm font-medium text-foreground">
          {label}
        </Label>
      )}
      <div className="relative w-full flex items-center">
        {RightIcon && (
          <div className="absolute right-3 text-muted-foreground pointer-events-none">
            <RightIcon className="h-4 w-4" />
          </div>
        )}
        <Input
          id={name}
          name={name}
          dir={dir}
          type={inputType}
          placeholder={placeholder}
          {...registerProps}
          {...props}
          className={cn(
            "p-4 w-full rounded-sm border-input bg-transparent px-3 transition-colors",
            "placeholder:text-muted-foreground/70",
            "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0",
            "aria-invalid:border-destructive aria-invalid:ring-destructive/40",
            error && "border-destructive focus-visible:ring-destructive/50",
            RightIcon ? "pr-10" : "pr-3",
            (LeftIcon || isPassword) && "pl-10",
            placeholderPosition,
            className,
          )}
        />
        {LeftIcon && !isPassword && (
          <div className="absolute left-3 text-muted-foreground pointer-events-none">
            <LeftIcon className="h-4 w-4" />
          </div>
        )}
        {isPassword && (
          <button
            type="button"
            onClick={() => setIsShowPass((p) => !p)}
            className="absolute left-3 text-muted-foreground hover:text-foreground transition-colors focus:outline-none"
            tabIndex={-1}
          >
            {isShowPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
      {error && (
        <p className="text-xs font-medium text-destructive animate-in fade-in-50 slide-in-from-top-1">
          {error}
        </p>
      )}
    </div>
  );
};

export default TextField;