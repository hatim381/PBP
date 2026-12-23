import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Incline son contenu sous le pointeur, comme une carte tenue en main. */
export function Tilt({ children, className, max = 9 }: { children: ReactNode; className?: string; max?: number }) {
  function move(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "touch") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--ry", `${(((e.clientX - r.left) / r.width) * 2 - 1) * max}deg`);
    el.style.setProperty("--rx", `${-(((e.clientY - r.top) / r.height) * 2 - 1) * max}deg`);
  }
  function leave(e: PointerEvent<HTMLDivElement>) {
    e.currentTarget.style.setProperty("--ry", "-5deg");
    e.currentTarget.style.setProperty("--rx", "3deg");
  }
  return (
    <div
      className={cn("tilt", className)}
      style={{ "--ry": "-5deg", "--rx": "3deg" } as CSSProperties}
      onPointerMove={move}
      onPointerLeave={leave}
    >
      {children}
    </div>
  );
}
