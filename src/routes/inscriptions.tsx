import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { EmptyState } from "@/components/empty-state";
import { safeListTournaments } from "@/lib/safe-list";
import { PublicShell } from "@/components/layout/public-shell";
import { TournamentCard } from "@/components/tournament-card";
import { Button } from "@/components/ui/button";
import { eventDate, nextEvent, todayInParis } from "@/lib/season";
import { listTournaments, type ListedTournament } from "@/lib/server/api-public";

export const Route = createFileRoute("/inscriptions")({
  loader: async () => ({ list: await safeListTournaments(), next: nextEvent(todayInParis(), "concours") }),
  head: () => ({ meta: [{ title: "Inscriptions | Pétanque Bohra Paris" }] }),
  component: Inscriptions,
});

function Inscriptions() {
  const initial = Route.useLoaderData();
  const list = useQuery({
    queryKey: ["tournaments"],
    queryFn: (): ReturnType<typeof listTournaments> => listTournaments(),
    initialData: initial.list,
  });
  const rows: ListedTournament[] = list.data ?? [];
  const open = rows.filter((t) => t.status === "registrations_open");
  const next = initial.next;

  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="font-display text-6xl sm:text-7xl">Inscrire une équipe</h1>
        <div className="mt-8 grid gap-4">
          {open.length === 0 ? (
            <EmptyState
              title="Aucune inscription ouverte"
              body={
                next
                  ? `Prochain rendez-vous : ${next.title}, ${eventDate(next)}. Le formulaire s'affichera ici dès l'ouverture des inscriptions.`
                  : "Le formulaire s'affichera ici dès l'ouverture des inscriptions."
              }
              actions={
                <Button asChild>
                  <Link to="/calendrier">Voir le calendrier</Link>
                </Button>
              }
            />
          ) : (
            open.map((t) => (
              <div key={t.id} className="grid gap-2 sm:grid-cols-[1fr_auto] sm:items-center">
                <TournamentCard t={t} />
                <Button asChild size="lg">
                  <Link to="/concours/$id/inscription" params={{ id: t.id }}>
                    Inscrire mon équipe
                  </Link>
                </Button>
              </div>
            ))
          )}
        </div>
      </div>
    </PublicShell>
  );
}
