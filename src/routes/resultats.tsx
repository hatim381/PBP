import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { safeListTournaments } from "@/lib/safe-list";
import { PublicShell } from "@/components/layout/public-shell";
import { TournamentCard } from "@/components/tournament-card";
import { SEASON_2026 } from "@/lib/season";
import { annualRanking, listTournaments, type AnnualRankingRow, type ListedTournament } from "@/lib/server/api-public";
import { fullName } from "@/lib/utils";

export const Route = createFileRoute("/resultats")({
  loader: async () => {
    const [list, ranking] = await Promise.all([safeListTournaments(), annualRanking().catch(() => [])]);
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

        {archived.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl">Anciens concours</h2>
          <div className="mt-4 grid gap-3">
            {archived.map((t) => (
              <TournamentCard key={t.id} t={t} />
            ))}
          </div>
        </section>
        )}

        <section className="mt-12">
          <h2 className="font-display text-4xl">Saison 2026</h2>
          <p className="mt-2 max-w-prose text-lg">
            Les concours de 2026 que nous avons retrouvés. Les scores ne sont pas sur le site : si vous les avez, envoyez-les
            au bureau.
          </p>
          <ol className="mt-5 grid gap-5 md:grid-cols-2">
            {SEASON_2026.map((c) => (
              <li key={c.date + c.title} className="plaque grid grid-cols-[1fr_auto] items-center gap-4 rounded-lg bg-chalk px-5 py-4">
                <div>
                  <p className="text-ink-soft first-letter:uppercase">{c.date} 2026</p>
                  <h3 className="mt-0.5 font-display text-3xl">{c.title}</h3>
                  <p className="mt-1">{c.detail}</p>
                </div>
                {c.teams ? (
                  <p className="boule boule-acier grid size-20 place-content-center text-center text-sm leading-none">
                    <span className="block font-display text-4xl">{c.teams}</span>
                    équipes
                  </p>
                ) : null}
              </li>
            ))}
          </ol>
          <p className="mt-6 max-w-prose text-lg">
            <span className="font-semibold">Ligue PBP 2026 :</span> six soirées, les 10 et 24 avril, 1er et 29 mai, 5 et 12
            juin.
          </p>
        </section>
      </div>
    </PublicShell>
  );
}
