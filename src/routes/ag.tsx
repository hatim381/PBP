import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarPlus } from "lucide-react";
import { PublicShell } from "@/components/layout/public-shell";
import { Tilt } from "@/components/tilt";
import { Button } from "@/components/ui/button";
import { downloadIcs } from "@/lib/download";
import { AG, SEASON } from "@/lib/season";

export const Route = createFileRoute("/ag")({
  head: () => ({ meta: [{ title: "Assemblée générale 2027 | Pétanque Bohra Paris" }] }),
  component: InvitationAG,
});

function InvitationAG() {
  return (
    <PublicShell>
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-10 md:grid-cols-[1fr_26rem] md:py-14">
        <div>
          <h1 className="font-display text-6xl sm:text-8xl">Assemblée générale 2027</h1>
          <p className="mt-4 text-2xl font-semibold">Vendredi 15 janvier 2027 à 19h30</p>
          <p className="mt-1 text-xl">Au {AG.place.replace("Mawaid", "mawaid")}</p>
          <p className="mt-5 max-w-prose text-lg">
            Tous les membres sont conviés au dîner et à la présentation des comptes 2026. Merci de vous inscrire auprès du
            bureau pour fêter cette nouvelle année ensemble.
          </p>
          <p className="mt-4 inline-block rounded-md bg-brique px-4 py-2 text-lg font-semibold text-white">Topi obligatoire</p>
          <h2 className="mt-8 font-display text-3xl">Au menu</h2>
          <dl className="mt-2 max-w-md border-t border-ink/25 text-lg">
            {AG.menu.map((m) => (
              <div key={m.t} className="flex justify-between gap-6 border-b border-ink/25 py-2">
                <dt className="font-semibold">{m.t}</dt>
                {m.d ? <dd>{m.d}</dd> : null}
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              size="lg"
              onClick={() => downloadIcs(SEASON.filter((e) => e.id === AG.id), "assemblee-generale-pbp-2027.ics")}
            >
              <CalendarPlus aria-hidden /> Ajouter à mon agenda
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/paiement">Coordonnées bancaires</Link>
            </Button>
          </div>
        </div>
        <Tilt className="mx-auto w-full max-w-md">
          <img
            src="/invitation-ag-2027.jpg"
            alt="Invitation à l'assemblée générale 2027 de l'association Pétanque Bohra Paris, le 15 janvier 2027 à 19h30."
            width={1206}
            height={1608}
            className="h-auto w-full rounded-lg shadow-panel"
          />
        </Tilt>
      </div>
    </PublicShell>
  );
}
