import { createFileRoute, Link } from "@tanstack/react-router";
import { PublicShell } from "@/components/layout/public-shell";
import { Terrain3D } from "@/components/terrain-3d";
import { TerrainLinks } from "@/components/terrain-panel";
import { Button } from "@/components/ui/button";
import { TERRAIN, eventDate, nextEvent, todayInParis, type SeasonEvent } from "@/lib/season";

export const Route = createFileRoute("/terrain")({
  loader: () => {
    const today = todayInParis();
    const dates = [nextEvent(today, "entrainement"), nextEvent(today, "ligue"), nextEvent(today, "concours")];
    return dates.filter((e): e is SeasonEvent => !!e).sort((a, b) => a.date.localeCompare(b.date));
  },
  head: () => ({ meta: [{ title: "Le terrain d'Ozoir | Pétanque Bohra Paris" }] }),
  component: Terrain,
});

function Terrain() {
  const next = Route.useLoaderData();
  return (
    <PublicShell>
      <div className="gravier">
        <div className="mx-auto max-w-6xl px-4 pt-12 pb-10 sm:pt-16">
          <h1 className="font-display text-[clamp(2.75rem,12.5vw,6.5rem)]">
            {TERRAIN.street}
            <br />
            <span className="whitespace-nowrap">{TERRAIN.city}</span>
          </h1>
          <div className="mt-7">
            <TerrainLinks />
          </div>
        </div>
        <div className="madrier" />
      </div>
      <Terrain3D />
      <div className="bg-chalk">
        <p className="mx-auto max-w-6xl px-4 pt-5 text-ink-soft">
          Maquette d'ambiance, faite d'après des photos du lieu. Ce n'est pas un plan à l'échelle. Faites glisser pour
          tourner autour.
        </p>
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 md:grid-cols-2">
          <div>
            <h2 className="font-display text-4xl">Le terrain n'est pas à nous</h2>
            <p className="mt-3 max-w-prose text-lg">
              Il appartient au club Ozoir Pétanque, qui nous laisse y jouer. Pétanque Bohra Paris est une association
              distincte : pour nos concours, nos ligues et nos entraînements, voyez avec nos organisateurs, pas avec le
              club d'Ozoir.
            </p>
          </div>
          {next.length ? (
            <div>
              <h2 className="font-display text-4xl">Prochains passages</h2>
              <dl className="mt-3 border-t border-line text-lg">
                {next.map((e) => (
                  <div key={e.id} className="flex flex-wrap justify-between gap-x-6 border-b border-line py-3">
                    <dt className="font-semibold">{e.title}</dt>
                    <dd>{eventDate(e)}</dd>
                  </div>
                ))}
              </dl>
              <Button asChild variant="outline" className="mt-5">
                <Link to="/calendrier">Toutes les dates</Link>
              </Button>
            </div>
          ) : null}
        </div>
      </div>
    </PublicShell>
  );
}
