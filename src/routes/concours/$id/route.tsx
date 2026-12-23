import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { PublicShell } from "@/components/layout/public-shell";
import { TournamentStatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { formatLabel } from "@/lib/engine/types";
import { getTournamentPublic } from "@/lib/server/api-public";
import { cn, formatDateFr } from "@/lib/utils";

export const Route = createFileRoute("/concours/$id")({
  component: TournamentLayout,
});

function TournamentLayout() {
  const { id } = Route.useParams();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const q = useQuery({
    queryKey: ["t", id],
    queryFn: () => getTournamentPublic({ data: { id } }),
    refetchInterval: 8000,
  });
  const t = q.data?.tournament;
  const open = t?.status === "registrations_open";

  const tabs = [
    { to: "/concours/$id" as const, label: "Aperçu", suffix: "" },
    { to: "/concours/$id/live" as const, label: "Direct", suffix: "/live" },
    { to: "/concours/$id/poules" as const, label: "Poules", suffix: "/poules" },
    { to: "/concours/$id/matchs" as const, label: "Matchs", suffix: "/matchs" },
    { to: "/concours/$id/classement" as const, label: "Classement", suffix: "/classement" },
    { to: "/concours/$id/tableau" as const, label: "Tableau", suffix: "/tableau" },
    { to: "/concours/$id/equipe" as const, label: "Mon équipe", suffix: "/equipe" },
  ];

  return (
    <PublicShell tournamentId={id}>
      <div className="border-b border-line bg-chalk">
        <div className="mx-auto max-w-6xl px-4 py-8">
          {t ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h1 className="mt-1 font-display text-5xl sm:text-6xl">{t.name}</h1>
                  <p className="mt-2 max-w-2xl text-sm text-ink-soft">{t.description}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <TournamentStatusBadge status={t.status} />
                  {open ? (
                    <Button asChild>
                      <Link to="/concours/$id/inscription" params={{ id }}>
                        Inscrire une équipe
                      </Link>
                    </Button>
                  ) : null}
                </div>
              </div>
              <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-ink-soft">
                <span>
                  {formatDateFr(t.date)} {t.startTime ? `à ${t.startTime.replace(":", "h")}` : ""}
                </span>
                <span>{formatLabel(t.teamFormat)}</span>
                <span>{t.venueName}</span>
                <span>{t.courtCount} terrains</span>
                <span>Parties en {t.targetPoints} points</span>
                <span>
                  {t.maxTeams} équipes maximum
                </span>
              </p>
            </>
          ) : (
            <div className="h-24 animate-pulse rounded-xl bg-ink/7" />
          )}
        </div>
        <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-3">
          {tabs.map((tab) => {
            const base = `/concours/${id}`;
            const target = `${base}${tab.suffix}`;
            const active = tab.suffix === "" ? pathname === base || pathname === `${base}/` : pathname.startsWith(target);
            return (
              <Link
                key={tab.to}
                to={tab.to}
                params={{ id }}
                className={cn(
                  "flex min-h-11 shrink-0 items-center rounded-md px-4 text-sm font-medium",
                  active ? "bg-volet text-white" : "text-ink-soft hover:bg-ink/7",
                )}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-4 py-8">
        {q.data ? <Outlet /> : <p className="text-sm text-ink-soft">Chargement…</p>}
      </div>
    </PublicShell>
  );
}
