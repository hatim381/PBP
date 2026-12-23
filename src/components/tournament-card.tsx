import { Link } from "@tanstack/react-router";
import { TournamentStatusBadge } from "@/components/status-badge";
import { formatLabel } from "@/lib/engine/types";
import { monthShort } from "@/lib/season";
import type { ListedTournament } from "@/lib/server/api-public";

export function TournamentCard({ t }: { t: ListedTournament }) {
  return (
    <Link
      to="/concours/$id"
      params={{ id: t.id }}
      className="grid grid-cols-[4rem_1fr] items-center gap-x-5 rounded-lg border border-line bg-chalk p-4 hover:border-volet sm:grid-cols-[5rem_1fr_auto]"
    >
      <p className="text-center font-display text-2xl">
        {t.date ? (
          <>
            <span className="block text-5xl">{Number(t.date.slice(8, 10))}</span>
            {monthShort(t.date.slice(0, 10))} {t.date.slice(0, 4)}
          </>
        ) : (
          "Date à venir"
        )}
      </p>
      <div className="min-w-0">
        <h3 className="font-display text-3xl">{t.name}</h3>
        <p className="mt-1 text-ink-soft">
          {[
            formatLabel(t.teamFormat),
            t.startTime ? `à ${t.startTime.replace(":", "h")}` : null,
            `${t.validatedCount} équipes sur ${t.maxTeams}`,
            t.venueName,
          ]
            .filter(Boolean)
            .join(", ")}
        </p>
      </div>
      <div className="col-start-2 mt-2 justify-self-start sm:col-start-3 sm:mt-0">
        <TournamentStatusBadge status={t.status} />
      </div>
    </Link>
  );
}
