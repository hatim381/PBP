import { createFileRoute, Link } from "@tanstack/react-router";
import { PublicShell } from "@/components/layout/public-shell";
import { Button } from "@/components/ui/button";
import { TERRAIN } from "@/lib/season";

export const Route = createFileRoute("/association")({
  head: () => ({ meta: [{ title: "Le club | Pétanque Bohra Paris" }] }),
  component: Association,
});

const RENDEZ_VOUS = [
  { t: "Les concours", d: "Six concours de mars à juillet 2027, en tête-à-tête, doublettes et triplettes, pour les hommes, les femmes et les équipes mixtes." },
  { t: "La Ligue PBP", d: "Six soirées, toujours le vendredi, d'avril à juin." },
  { t: "Les entraînements", d: "De janvier à mars, le vendredi, ou le samedi à la mi-février." },
  { t: "Tuléar", d: "La 15e édition se joue à Madagascar, du 24 au 28 mars." },
];

function Association() {
  return (
    <PublicShell>
      <div className="bg-chalk">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 md:grid-cols-[1fr_auto]">
          <div>
            <h1 className="font-display text-6xl sm:text-8xl">Pétanque Bohra Paris</h1>
            <p className="mt-4 max-w-prose text-xl">
              PBP est une association de pétanque. Elle organise ses concours, sa ligue du vendredi et ses entraînements
              à Ozoir-la-Ferrière, sur le terrain du club Ozoir Pétanque.
            </p>
          </div>
          <img src="/logo-pbp.png" alt="Logo PBP : la tour Eiffel posée sur une boule" width={256} height={256} className="size-44 md:size-64" />
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-4 py-12">
        <dl className="grid gap-x-12 gap-y-8 sm:grid-cols-2">
          {RENDEZ_VOUS.map((r) => (
            <div key={r.t}>
              <dt className="font-display text-3xl">{r.t}</dt>
              <dd className="mt-1.5 max-w-prose text-lg">{r.d}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-10 flex flex-wrap gap-2">
          <Button asChild>
            <Link to="/calendrier">Voir le calendrier</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/terrain">{TERRAIN.street}, Ozoir</Link>
          </Button>
        </div>
      </div>
    </PublicShell>
  );
}
