import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { EmptyState } from "@/components/empty-state";
import { safeListTournaments } from "@/lib/safe-list";
import { PublicShell } from "@/components/layout/public-shell";
import { TournamentCard } from "@/components/tournament-card";
import { Button } from "@/components/ui/button";
import { eventDate, nextEvent, todayInParis } from "@/lib/season";
import { listTournaments, type ListedTournament } from "@/lib/server/api-public";

export const Route = createFileRoute("/concours/")({
  loader: async () => ({ list: await safeListTournaments(), next: nextEvent(todayInParis(), "concours") }),
  head: () => ({ meta: [{ title: "Concours | Pétanque Bohra Paris" }] }),
  component: ConcoursList,
});

function ConcoursList() {
  const initial = Route.useLoaderData();
  const list = useQuery({
    queryKey: ["tournaments"],
    queryFn: (): ReturnType<typeof listTournaments> => listTournaments(),
    initialData: initial.list,
  });
  const rows: ListedTournament[] = (list.data ?? []).filter((t) => t.status !== "draft");
  const next = initial.next;

  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="font-display text-6xl sm:text-7xl">Concours</h1>
        <p className="mt-3 max-w-prose text-lg">
          Équipes, poules, terrains, scores et tableau final de chaque concours, mis à jour pendant la partie.
        </p>
        <div className="mt-8 grid gap-3">
          {rows.length === 0 ? (
            <EmptyState
              title="Pas encore de fiche de concours"
              body={
                next
                  ? `Prochain rendez-vous : ${next.title}, ${eventDate(next)}. Sa fiche apparaîtra ici à l'ouverture des inscriptions.`
                  : "La fiche du prochain concours apparaîtra ici à l'ouverture des inscriptions."
              }
              actions={
                <Button asChild>
                  <Link to="/calendrier">Voir le calendrier</Link>
                </Button>
              }
            />
          ) : (
            rows.map((t) => <TournamentCard key={t.id} t={t} />)
          )}
        </div>
      </div>
    </PublicShell>
  );
}
