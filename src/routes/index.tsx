import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { EpreuveList } from "@/components/epreuve-list";
import { safeListTournaments } from "@/lib/safe-list";
import { PublicShell } from "@/components/layout/public-shell";
import { MatchCard } from "@/components/match-card";
import { SeasonBoard } from "@/components/season-board";
import { TerrainLinks } from "@/components/terrain-panel";
import { Tilt } from "@/components/tilt";
import { TournamentCard } from "@/components/tournament-card";
import { Button } from "@/components/ui/button";
import { AG, SEASON, TERRAIN, isPast, monthShort, todayInParis, weekdayShort } from "@/lib/season";
import { getTournamentPublic, listTournaments, type ListedTournament } from "@/lib/server/api-public";

export const Route = createFileRoute("/")({
  loader: async () => ({ list: await safeListTournaments(), today: todayInParis() }),
  component: Home,
});

function Home() {
  const initial = Route.useLoaderData();
  const { today } = initial;
  const list = useQuery({
    queryKey: ["tournaments"],
    queryFn: (): ReturnType<typeof listTournaments> => listTournaments(),
    initialData: initial.list,
  });
  const rows: ListedTournament[] = (list.data ?? []).filter((t) => t.status !== "draft");
  const live = rows.find((t) => t.status === "in_progress");
  const open = rows.filter((t) => t.status === "registrations_open");
  const concours = SEASON.filter((e) => e.kind === "concours" && !isPast(e, today));

  return (
    <PublicShell>
      {live ? <LiveBand t={live} /> : null}
      <section className="bg-chalk">
        <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-x-10 gap-y-5 px-4 pt-9 pb-7 sm:pt-12">
          <h1 className="font-display text-[clamp(3.25rem,11vw,6.75rem)] leading-[0.86]">
            La saison 2027,
            <br />
            piste par piste
          </h1>
          <div className="flex flex-wrap gap-2 pb-1">
            <Button asChild size="lg">
              <Link to="/inscriptions">Inscrire une équipe</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/calendrier">Toutes les dates</Link>
            </Button>
          </div>
        </div>
      </section>
      <SeasonBoard today={today} tournaments={rows} />

      {today <= AG.date ? (
        <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 pt-14 md:grid-cols-[17rem_1fr] md:gap-14">
          <Tilt className="mx-auto w-full max-w-68" max={14}>
            <Link to="/ag" className="block">
              <img
                src="/invitation-ag-2027.jpg"
                alt="Invitation à l'assemblée générale 2027"
                width={1206}
                height={1608}
                loading="lazy"
                className="h-auto w-full rounded-lg shadow-panel"
              />
            </Link>
          </Tilt>
          <div>
            <h2 className="font-display text-5xl sm:text-6xl">Assemblée générale le 15 janvier</h2>
            <p className="mt-3 max-w-prose text-lg">
              Vendredi à 19h30, au mawaid Masdjeed. Tous les membres sont conviés au dîner. Pour vous inscrire,
              répondez au sondage dans le groupe WhatsApp. Topi obligatoire.
            </p>
            <Button asChild className="mt-5">
              <Link to="/ag">Voir l'invitation</Link>
            </Button>
          </div>
        </section>
      ) : null}

      {open.length ? (
        <section className="mx-auto max-w-6xl px-4 pt-14">
          <h2 className="font-display text-4xl sm:text-5xl">Inscriptions ouvertes</h2>
          <div className="mt-5 grid gap-3">
            {open.map((t) => (
              <TournamentCard key={t.id} t={t} />
            ))}
          </div>
        </section>
      ) : null}

      {concours.length ? (
        <section className="mx-auto max-w-6xl px-4 pt-14">
          <h2 className="font-display text-4xl sm:text-5xl">Les concours à venir</h2>
          <ol className="mt-5 border-t-2 border-ink">
            {concours.map((e) => (
              <li
                key={e.id}
                className="grid grid-cols-[4.5rem_1fr] gap-x-4 gap-y-1 border-b border-ink/25 py-4 md:grid-cols-[7rem_1fr_1fr] md:items-center"
              >
                <p className="row-span-2 font-display text-2xl md:row-span-1 md:text-3xl">
                  <span className="block text-5xl md:inline md:text-6xl">{Number(e.date.slice(8))}</span>{" "}
                  {monthShort(e.date)}
                </p>
                <h3 className="text-xl font-semibold">
                  {e.title.replace(", vendredi", "")}
                  <span className="font-normal text-ink-soft"> {weekdayShort(e.date) === "ven" ? "le vendredi" : "le dimanche"}</span>
                </h3>
                {e.epreuves ? <EpreuveList epreuves={e.epreuves} /> : null}
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      <section className="mx-auto grid max-w-6xl gap-6 px-4 pt-16 md:grid-cols-2 md:items-end">
        <div>
          <h2 className="font-display text-4xl sm:text-5xl">On joue à <span className="whitespace-nowrap">Ozoir-la-Ferrière</span></h2>
          <p className="mt-3 max-w-prose text-lg">
            {TERRAIN.address}. Le terrain est celui du club Ozoir Pétanque, qui nous le laisse utiliser. PBP est une
            association à part.
          </p>
        </div>
        <div className="grid gap-3 md:justify-items-end">
          <Button asChild variant="outline">
            <Link to="/terrain">Visiter la maquette en 3D</Link>
          </Button>
          <TerrainLinks />
        </div>
      </section>
    </PublicShell>
  );
}

function LiveBand({ t }: { t: ListedTournament }) {
  const snap = useQuery({
    queryKey: ["t", t.id],
    queryFn: () => getTournamentPublic({ data: { id: t.id } }),
    refetchInterval: 6000,
  });
  const matches = (snap.data?.matches ?? []).filter((m) => m.status === "live").slice(0, 4);
  return (
    <section className="bg-volet-deep text-white">
      <div className="mx-auto max-w-6xl px-4 py-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-4xl">{t.name}, en ce moment</h2>
          <Button asChild variant="paper">
            <Link to="/concours/$id/live" params={{ id: t.id }}>
              Suivre en direct
            </Link>
          </Button>
        </div>
        {matches.length ? (
          <div className="mt-5 grid gap-3 text-ink md:grid-cols-2">
            {matches.map((m) => (
              <MatchCard key={m.id} match={m} teams={snap.data?.teams ?? []} courts={snap.data?.courts ?? []} />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
