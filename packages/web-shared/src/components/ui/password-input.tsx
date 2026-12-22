import { cn } from "@shared/lib/utils";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import type { ComponentProps } from "react";

type PasswordInputProps = Omit<ComponentProps<"input">, "type">;

function PasswordInput({ className, disabled, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        type={visible ? "text" : "password"}
        disabled={disabled}
        className={cn(className, "pr-11")}
        {...props}
      />
      <button
        type="button"
        disabled={disabled}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        onClick={() => {
          setVisible((prev) => !prev);
        }}
        className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 transition-colors hover:text-orange-600 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
      >
        {visible ? (
          <EyeOff className="h-4.5 w-4.5" aria-hidden="true" />
        ) : (
          <Eye className="h-4.5 w-4.5" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}

export { PasswordInput };
