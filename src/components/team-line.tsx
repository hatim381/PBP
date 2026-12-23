import type { Team } from "@/lib/server/types";
import { cn, fullName } from "@/lib/utils";

export function TeamLine({
  team,
  invert = false,
  size = "md",
  align = "start",
}: {
  team: Team | undefined;
  invert?: boolean;
  size?: "sm" | "md";
  align?: "start" | "end";
}) {
  if (!team) {
    return <span className={cn("italic", invert ? "text-ink-soft" : "text-ink-soft")}>À déterminer</span>;
  }
  return (
    <span className={cn("flex min-w-0 flex-col", align === "end" && "items-end text-right")}>
      <span className={cn("max-w-full truncate font-medium", size === "sm" ? "text-sm" : "text-base")}>
        {team.number ? <span className="mr-1.5 font-mono text-xs text-volet">#{team.number}</span> : null}
        {team.name}
      </span>
      <span className={cn("max-w-full truncate text-xs", invert ? "text-ink-soft" : "text-ink-soft")}>
        {team.players.map((p) => fullName(p.firstName, p.lastName)).join(", ")}
      </span>
    </span>
  );
}
