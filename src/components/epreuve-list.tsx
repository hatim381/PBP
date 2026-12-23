import { FORMAT_PLURAL, type Epreuve } from "@/lib/season";
import { cn } from "@/lib/utils";

export function EpreuveList({ epreuves, className }: { epreuves: Epreuve[]; className?: string }) {
  return (
    <ul className={cn("flex flex-wrap gap-x-7 gap-y-1 text-lg", className)}>
      {epreuves.map((e) => (
        <li key={e.public}>
          <span className="font-semibold">{FORMAT_PLURAL[e.format]}</span>
          {e.public === "Mixte" ? null : <span className="text-ink-soft"> {e.public.toLowerCase()}</span>}
        </li>
      ))}
    </ul>
  );
}
