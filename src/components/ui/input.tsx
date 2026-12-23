import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "flex h-11 w-full rounded-md border border-line bg-white px-3 text-sm text-ink placeholder:text-ink-soft outline-none transition-colors focus-visible:ring-2 focus-visible:ring-volet disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
