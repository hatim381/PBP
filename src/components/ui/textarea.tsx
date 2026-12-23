import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "flex min-h-28 w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink placeholder:text-ink-soft outline-none transition-colors focus-visible:ring-2 focus-visible:ring-volet disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
