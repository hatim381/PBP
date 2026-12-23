import type { Standing } from "@/lib/engine/ranking";
import type { Team } from "@/lib/server/types";
import { cn } from "@/lib/utils";
import { TeamLine } from "@/components/team-line";

export function PoolTable({
  letter,
  standings,
  teams,
  invert = false,
}: {
  letter: string;
  standings: Standing[];
  teams: Team[];
  invert?: boolean;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border",
        invert ? "border-line bg-white" : "border-line bg-chalk",
      )}
    >
      <div
        className={cn(
          "flex items-center justify-between px-4 py-3",
          invert ? "bg-chalk text-ink" : "bg-chalk",
        )}
      >
        <h3 className="font-display text-lg">Poule {letter}</h3>
        <span className={cn("text-xs", invert ? "text-volet" : "text-ink-soft")}>
          {standings.length} équipes
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[34rem] text-sm">
          <thead>
            <tr className={cn("text-left text-xs", invert ? "text-ink-soft" : "text-ink-soft")}>
              <th className="px-3 py-2 font-medium">Rang</th>
              <th className="px-3 py-2 font-medium">Équipe</th>
              <th className="px-2 py-2 text-center font-medium">J</th>
              <th className="px-2 py-2 text-center font-medium">V</th>
              <th className="px-2 py-2 text-center font-medium">D</th>
              <th className="px-2 py-2 text-center font-medium">PP</th>
              <th className="px-2 py-2 text-center font-medium">PC</th>
              <th className="px-2 py-2 text-center font-medium">Diff</th>
            </tr>
          </thead>
          <tbody>
            {standings.map((s) => {
              const team = teams.find((t) => t.id === s.teamId);
              return (
                <tr
                  key={s.teamId}
                  className={cn(
                    "border-t tabular-nums",
                    invert ? "border-line" : "border-line",
                    s.qualified && (invert ? "bg-volet/10" : "bg-volet/10"),
                  )}
                >
                  <td className="px-3 py-2.5 font-display text-base">{s.rank}</td>
                  <td className="px-3 py-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <TeamLine team={team} invert={invert} size="sm" />
                      {s.qualified ? (
                        <span className="text-xs font-medium text-volet">
                          Qualifiée
                        </span>
                      ) : null}
                    </div>
                  </td>
                  <td className="px-2 py-2.5 text-center">{s.played}</td>
                  <td className="px-2 py-2.5 text-center font-medium">{s.wins}</td>
                  <td className="px-2 py-2.5 text-center">{s.losses}</td>
                  <td className="px-2 py-2.5 text-center">{s.pointsFor}</td>
                  <td className="px-2 py-2.5 text-center">{s.pointsAgainst}</td>
                  <td className={cn("px-2 py-2.5 text-center", s.diff > 0 ? "text-mousse" : s.diff < 0 ? "text-brique" : "")}>
                    {s.diff > 0 ? `+${s.diff}` : s.diff}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
