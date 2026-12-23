import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { PublicShell } from "@/components/layout/public-shell";
import { TournamentCard } from "@/components/tournament-card";
import { annualRanking, listTournaments, type AnnualRankingRow, type ListedTournament } from "@/lib/server/api-public";
import { fullName } from "@/lib/utils";

export const Route = createFileRoute("/resultats")({
  loader: async () => {
    const [list, ranking] = await Promise.all([listTournaments(), annualRanking()]);
    return { list, ranking };
  },
  component: Resultats,
});

function Resultats() {
  const initial = Route.useLoaderData();
  const list = useQuery({
    queryKey: ["tournaments"],
    queryFn: (): ReturnType<typeof listTournaments> => listTournaments(),
    initialData: initial.list,
  });
  const ranking = useQuery({
    queryKey: ["annual"],
    queryFn: (): ReturnType<typeof annualRanking> => annualRanking(),
    initialData: initial.ranking,
  });
  const rows: ListedTournament[] = list.data ?? [];
  const rankingRows: AnnualRankingRow[] = ranking.data ?? [];
  const archived = rows.filter((t) => t.status === "archived" || t.status === "finished");

  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="mt-2 font-display text-6xl sm:text-7xl">Résultats</h1>
        <p className="mt-3 max-w-prose text-lg">
          Les concours joués, leurs vainqueurs et le classement des joueurs.
        </p>

        {rankingRows.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-2xl">Classement des joueurs</h2>
          <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-chalk">
            <table className="w-full min-w-[32rem] text-sm">
              <thead className="bg-chalk text-xs text-ink-soft">
                <tr>
                  <th className="px-3 py-2 text-left">Rang</th>
                  <th className="px-3 py-2 text-left">Joueur</th>
                  <th className="px-3 py-2 text-center">Participations</th>
                  <th className="px-3 py-2 text-center">Victoires</th>
                  <th className="px-3 py-2 text-center">Podiums</th>
                </tr>
              </thead>
              <tbody>
                {rankingRows.map((row) => (
                  <tr key={row.playerId} className="border-t border-line">
                    <td className="px-3 py-2.5 font-display">{row.rank}</td>
                    <td className="px-3 py-2.5">
                      {fullName(row.firstName, row.lastName)}
                      <span className="ml-2 text-xs text-ink-soft">{row.club}</span>
                    </td>
                    <td className="px-3 py-2.5 text-center tabular-nums">{row.tournaments}</td>
                    <td className="px-3 py-2.5 text-center tabular-nums">{row.wins}</td>
                    <td className="px-3 py-2.5 text-center tabular-nums">{row.podiums}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        )}

        <section className="mt-12">
          <h2 className="font-display text-2xl">Anciens concours</h2>
          <div className="mt-4 grid gap-3">
            {archived.map((t) => (
              <TournamentCard key={t.id} t={t} />
            ))}
            <div className="grid grid-cols-[4rem_1fr] items-center gap-x-5 rounded-lg border border-line bg-chalk p-4 sm:grid-cols-[5rem_1fr]">
              <p className="text-center font-display text-2xl">
                <span className="block text-5xl">18</span>oct 2026
              </p>
              <div>
                <h3 className="font-display text-3xl">Open en doublettes</h3>
                <p className="mt-1 text-ink-soft">
                  34 équipes inscrites : 17 hommes, 14 mixtes et 3 femmes. Le classement n'a pas été saisi sur le site.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </PublicShell>
  );
}
