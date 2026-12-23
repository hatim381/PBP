import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarPlus } from "lucide-react";
import { useState } from "react";
import { EpreuveList } from "@/components/epreuve-list";
import { PublicShell } from "@/components/layout/public-shell";
import { Button } from "@/components/ui/button";
import { downloadIcs } from "@/lib/download";
import {
  AG,
  ALL_EVENTS,
  KIND_LABELS,
  TERRAIN,
  byMonth,
  isPast,
  monthLabel,
  todayInParis,
  weekdayShort,
  type EventKind,
} from "@/lib/season";
import { listTournaments } from "@/lib/server/api-public";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/calendrier")({
  loader: async () => ({ list: await listTournaments(), today: todayInParis() }),
  head: () => ({ meta: [{ title: "Calendrier 2027 | Pétanque Bohra Paris" }] }),
  component: Calendrier,
});

const FILTERS: { id: "tout" | EventKind; label: string }[] = [
  { id: "tout", label: "Tout" },
  { id: "concours", label: "Concours" },
  { id: "ligue", label: "Ligue PBP" },
  { id: "entrainement", label: "Entraînements" },
  { id: "miqaat", label: "Miqaats" },
];

function Calendrier() {
  const { list, today } = Route.useLoaderData();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("tout");
  const shown = ALL_EVENTS.filter((e) => filter === "tout" || e.kind === filter);

  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="font-display text-6xl sm:text-7xl">Calendrier 2027</h1>
        <p className="mt-3 max-w-prose text-lg">
          De janvier à début juillet. On joue au {TERRAIN.address}. Les miqaats sont signalés en vert, ils n'ont pas lieu au terrain.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrer les dates">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
                className={cn(
                  "h-11 rounded-md border px-4 font-medium",
                  filter === f.id ? "border-volet bg-volet text-white" : "border-line bg-chalk hover:border-volet",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
          <Button variant="outline" onClick={() => downloadIcs(shown, "calendrier-pbp-2027.ics")}>
            <CalendarPlus aria-hidden /> Ajouter à mon agenda
          </Button>
        </div>

        <div className="mt-10 grid gap-10">
          {byMonth(shown).map(({ ym, events }) => (
            <section key={ym} className="grid gap-x-8 md:grid-cols-[9rem_1fr]">
              <h2 className="pb-2 font-display text-4xl first-letter:uppercase">{monthLabel(ym)}</h2>
              <ol className="border-t-2 border-ink">
                {events.map((e) => {
                  const past = isPast(e, today);
                  const linked = list.filter((t) => t.date === e.date && t.status !== "draft");
                  return (
                    <li
                      key={e.id}
                      className={cn(
                        "grid grid-cols-[6.5rem_1fr] items-baseline gap-x-4 border-b border-ink/25 py-3 sm:grid-cols-[8rem_1fr]",
                        past && "text-ink-soft",
                      )}
                    >
                      <p className="flex items-baseline gap-2">
                        <span className="w-10 text-ink-soft">{weekdayShort(e.date)}.</span>
                        <span className="font-display text-4xl whitespace-nowrap">
                          {Number(e.date.slice(8))}
                          {e.end ? `-${Number(e.end.slice(8))}` : ""}
                        </span>
                      </p>
                      <div>
                        <h3
                          className={cn(
                            "text-xl",
                            e.kind === "entrainement" || e.kind === "miqaat" ? "font-medium" : "font-semibold",
                            e.kind === "miqaat" && "text-miqaat",
                          )}
                        >
                          {e.kind === "miqaat" ? <span className="pierre mr-2 inline-block size-3" aria-hidden /> : null}
                          {e.title.replace(", vendredi", "")}
                          {e.time ? <span className="font-normal"> à {e.time.replace(":", "h")}</span> : null}
                        </h3>
                        {e.epreuves ? <EpreuveList epreuves={e.epreuves} /> : null}
                        {e.detail || e.place || e.kind === "ozoir" ? (
                          <p className="text-ink-soft">
                            {[e.detail, e.kind === "ozoir" ? `${KIND_LABELS.ozoir}.` : null, e.place ? `${e.place}.` : null]
                              .filter(Boolean)
                              .join(" ")}
                          </p>
                        ) : null}
                        {e.id === AG.id && !past ? (
                          <Link to="/ag" className="mt-1 inline-block font-semibold text-volet underline underline-offset-4">
                            Voir l'invitation
                          </Link>
                        ) : null}
                        {linked.map((t) => (
                          <Link
                            key={t.id}
                            to="/concours/$id"
                            params={{ id: t.id }}
                            className="mt-1 mr-4 inline-block font-semibold text-volet underline underline-offset-4"
                          >
                            {t.status === "registrations_open" ? `S'inscrire : ${t.name}` : t.name}
                          </Link>
                        ))}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
        </div>
      </div>
    </PublicShell>
  );
}
