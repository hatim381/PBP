import { cn } from "@/lib/utils";

export function Wordmark({ compact = false }: { compact?: boolean; invert?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <img
        src="/logo-mark.png"
        alt=""
        width={95}
        height={224}
        className={cn("w-auto shrink-0 mix-blend-multiply", compact ? "h-14" : "h-20")}
      />
      <span className={cn("font-display text-ink", compact ? "text-[1.7rem]" : "text-4xl")}>
        Pétanque
        <br />
        Bohra Paris
      </span>
    </span>
  );
}
