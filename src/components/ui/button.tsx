import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-base font-semibold disabled:pointer-events-none disabled:opacity-40 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "relief bg-volet text-white",
        invert: "bg-ink text-white hover:bg-volet-deep",
        paper: "relief relief-clair bg-white text-volet-deep",
        outline:
          "relief relief-clair border border-ink/30 bg-chalk text-ink hover:text-volet",
        ghost: "text-ink hover:bg-ink/7 hover:text-ink",
        danger: "bg-brique text-white hover:opacity-90",
        success: "bg-mousse text-white hover:opacity-90",
        link: "text-volet underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 px-4",
        sm: "h-9 rounded-md px-3 text-sm",
        lg: "h-13 px-6 text-lg",
        xl: "h-14 rounded-xl px-8 text-base",
        icon: "size-11",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp className={cn(buttonVariants({ variant, size, className }))} {...props} />
  );
}

export { buttonVariants };
