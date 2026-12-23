import { createFileRoute } from "@tanstack/react-router";
import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PublicShell } from "@/components/layout/public-shell";
import { Tilt } from "@/components/tilt";
import { Button } from "@/components/ui/button";
import { RIB } from "@/lib/season";

export const Route = createFileRoute("/paiement")({
  head: () => ({
    meta: [
      { title: "Payer par virement | Pétanque Bohra Paris" },
      // Page donnée aux membres et aux équipes : pas besoin de la trouver sur Google.
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: Paiement,
});

function CopyButton({ value, label }: { value: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <Button
      variant={label === "IBAN" ? "default" : "outline"}
      size="lg"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setDone(true);
          setTimeout(() => setDone(false), 2000);
        } catch {
          toast.error("Copie impossible. Sélectionnez le texte à la main.");
        }
      }}
    >
      {done ? <Check aria-hidden /> : <Copy aria-hidden />}
      {done ? `${label} copié` : `Copier ${label === "IBAN" ? "l'IBAN" : "le BIC"}`}
    </Button>
  );
}

function Paiement() {
  return (
    <PublicShell>
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-10 md:grid-cols-2 md:py-16">
        <div>
          <h1 className="font-display text-6xl sm:text-8xl">Payer par virement</h1>
          <p className="mt-4 max-w-prose text-lg">
            Pour une cotisation ou une inscription à un concours, faites un virement sur le compte de l'association.
            Indiquez dans le libellé votre nom et ce que vous payez.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <CopyButton value={RIB.iban.replaceAll(" ", "")} label="IBAN" />
            <CopyButton value={RIB.bic} label="BIC" />
          </div>
          <p className="mt-7 max-w-prose text-ink-soft">
            Avant de valider, vérifiez que votre banque affiche bien le titulaire {RIB.holder}. Si vous recevez
            un autre IBAN par message, demandez confirmation au bureau.
          </p>
        </div>
        <Tilt className="mx-auto w-full max-w-lg">
          <dl className="rib rounded-2xl p-6 text-white sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <dt className="text-white/80">Titulaire</dt>
                <dd className="font-display text-3xl sm:text-4xl">{RIB.holder}</dd>
              </div>
              <img src="/logo-pbp-96.png" alt="" width={64} height={64} className="size-16" />
            </div>
            <dt className="mt-8 text-white/80">IBAN</dt>
            <dd className="text-[clamp(0.9rem,4vw,1.5rem)] whitespace-nowrap font-semibold tabular-nums select-all">{RIB.iban}</dd>
            <dt className="mt-5 text-white/80">BIC</dt>
            <dd className="text-xl font-semibold select-all">{RIB.bic}</dd>
          </dl>
        </Tilt>
      </div>
    </PublicShell>
  );
}
