import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-sm px-2 py-0.5 text-sm font-semibold",
  {
    variants: {
      variant: {
        default: "bg-volet/10 text-volet",
        navy: "bg-ink/8 text-ink-soft",
        success: "bg-mousse/12 text-mousse",
        danger: "bg-brique/12 text-brique",
        warn: "bg-ambre/12 text-ambre",
        live: "bg-brique/12 text-brique",
        outline: "border border-line text-ink",
        paper: "bg-chalk text-ink-soft",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export function Badge({
  className,
  variant,
  ...props
}: HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
