import { buildCourtBoard, teamName } from "@/lib/court-board";
import type { Court, Match, Team } from "@/lib/server/types";
import { cn } from "@/lib/utils";

const STATE_LABEL = { live: "En cours", upcoming: "Prochain match", free: "Libre" } as const;

/** Les terrains côte à côte, comme sur place : une piste de gravier entre deux madriers. */
export function CourtBoard({ courts, matches, teams }: { courts: Court[]; matches: Match[]; teams: Team[] }) {
  const rows = buildCourtBoard(courts, matches);
  if (!rows.length) return <p className="text-ink-soft">Aucun terrain configuré pour ce concours.</p>;
  return (
    <div className="gravier">
      <div className="madrier" />
      {rows.map((row) => {
        const match = row.current ?? row.next;
        const live = row.state === "live";
        return (
          <div key={row.court.id}>
            <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-4 py-3.5 sm:grid-cols-[8rem_1fr_11rem]">
              <p className="font-display text-2xl">{row.court.name}</p>
              <p
                className={cn(
                  "justify-self-end font-medium sm:order-last",
                  live ? "text-brique" : "text-ink-soft",
                )}
              >
                {STATE_LABEL[row.state]}
                {!live && match?.scheduledAt ? ` ${match.scheduledAt}` : ""}
              </p>
              {match ? (
                <p className="col-span-2 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 text-lg sm:col-span-1">
                  <span className="truncate text-right font-semibold">{teamName(teams, match.team1Id)}</span>
                  <span className={cn("score-digit font-display text-3xl", live ? "text-brique" : "text-ink-soft")}>
                    {live ? `${match.score1 ?? 0} : ${match.score2 ?? 0}` : <span className="font-sans text-base font-normal">contre</span>}
                  </span>
                  <span className="truncate font-semibold">{teamName(teams, match.team2Id)}</span>
                </p>
              ) : (
                <p className="col-span-2 text-ink-soft sm:col-span-1 sm:text-center">Aucun match affecté</p>
              )}
            </div>
            <div className="madrier" />
          </div>
        );
      })}
    </div>
  );
}
