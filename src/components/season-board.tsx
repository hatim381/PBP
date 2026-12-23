import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { EpreuveList } from "@/components/epreuve-list";
import { Button } from "@/components/ui/button";
import {
  SEASON,
  byMonth,
  daysInMonth,
  eventDate,
  eventPlace,
  isPast,
  monthLabel,
  nextEvent,
  type EventKind,
  type SeasonEvent,
} from "@/lib/season";
import type { ListedTournament } from "@/lib/server/api-public";
import { cn } from "@/lib/utils";

const LOOK: Record<EventKind, { boule: string; size: string }> = {
  concours: { boule: "boule-acier", size: "size-8 text-base sm:size-11 sm:text-xl" },
  ligue: { boule: "boule-bleue", size: "size-6 text-sm sm:size-8 sm:text-base" },
  entrainement: { boule: "boule-craie", size: "size-6 text-sm sm:size-7" },
  club: { boule: "boule-bois", size: "size-6 text-sm sm:size-8 sm:text-base" },
  ozoir: { boule: "boule-bois", size: "size-6 text-sm sm:size-8 sm:text-base" },
};

const LEGEND: { kind: EventKind; label: string }[] = [
  { kind: "concours", label: "Concours" },
  { kind: "ligue", label: "Ligue PBP" },
  { kind: "entrainement", label: "Entraînement" },
  { kind: "club", label: "Autre rendez-vous" },
];

/** La saison vue du dessus : une piste par mois, une boule par rendez-vous, posée à sa date. */
export function SeasonBoard({ today, tournaments }: { today: string; tournaments: ListedTournament[] }) {
  const next = nextEvent(today, "concours") ?? SEASON[SEASON.length - 1]!;
  const [selected, setSelected] = useState<SeasonEvent>(next);
  const months = byMonth(SEASON);

  return (
    <div>
      <div className="gravier" role="group" aria-label="Calendrier de la saison, une piste par mois">
        <div className="madrier" />
        {months.map(({ ym, events }) => {
          const days = daysInMonth(ym);
          return (
            <div key={ym}>
              <div className="mx-auto flex max-w-6xl items-center px-4">
                <p className="w-16 shrink-0 font-display text-xl first-letter:uppercase sm:w-28 sm:text-3xl">
                  {monthLabel(ym)}
                </p>
                <div className="relative h-16 flex-1 sm:h-[4.75rem]">
                  {events.map((e, i) => {
                    const day = Number(e.date.slice(8));
                    const look = LOOK[e.kind];
                    const span = e.end ? Number(e.end.slice(8)) - day : 0;
                    const active = selected.id === e.id;
                    return (
                      <button
                        key={e.id}
                        type="button"
                        aria-pressed={active}
                        aria-label={`${eventDate(e)}, ${e.title}`}
                        onClick={() => setSelected(e)}
                        style={{
                          left: `${((day + span / 2 - 0.5) / days) * 100}%`,
                          top: `${i % 2 ? 66 : 34}%`,
                          ...(span ? { width: `${(span / days) * 100 + 4}%` } : null),
                        }}
                        className={cn(
                          "boule absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center font-display leading-none transition-transform duration-150 before:absolute before:-inset-2 before:content-[''] hover:z-10 hover:scale-110",
                          look.boule,
                          look.size,
                          span > 0 && "w-auto",
                          isPast(e, today) && "opacity-45",
                          active && "z-10 outline-3 outline-offset-3 outline-volet",
                        )}
                      >
                        {span ? `${day}-${day + span}` : day}
                        {e.id === next.id && !isPast(e, today) ? (
                          <span className="cochonnet absolute -right-3 -bottom-1 size-3 sm:-right-4 sm:size-4" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="madrier" />
            </div>
          );
        })}
      </div>

      <div className="bg-chalk">
        <div className="mx-auto grid max-w-6xl gap-x-12 gap-y-6 px-4 py-7 md:grid-cols-[1fr_auto]">
          <div aria-live="polite" className="md:min-h-44">
            <EventDetail event={selected} today={today} tournaments={tournaments} isNext={selected.id === next.id} />
          </div>
          <ul className="flex flex-wrap content-start gap-x-6 gap-y-2.5 text-base text-ink-soft md:w-48 md:flex-col">
            {LEGEND.map((l) => (
              <li key={l.kind} className="flex items-center gap-2.5">
                <span className={cn("boule size-4 shadow-none", LOOK[l.kind].boule)} aria-hidden />
                {l.label}
              </li>
            ))}
            <li className="flex items-center gap-2.5">
              <span className="cochonnet mx-0.5 size-3 shadow-none" aria-hidden />
              Prochain concours
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function EventDetail({
  event,
  today,
  tournaments,
  isNext,
}: {
  event: SeasonEvent;
  today: string;
  tournaments: ListedTournament[];
  isNext: boolean;
}) {
  const linked = tournaments.filter((t) => t.date === event.date && t.status !== "draft");
  const past = isPast(event, today);
  return (
    <>
      <p className="text-lg first-letter:uppercase">
        {eventDate(event)}
        {event.time ? ` à ${event.time.replace(":", "h")}` : ""}
        {isNext && !past ? <span className="ml-2 font-semibold text-brique">Prochain concours</span> : null}
      </p>
      <h2 className="mt-1 font-display text-4xl sm:text-5xl">{event.title}</h2>
      {event.epreuves ? <EpreuveList epreuves={event.epreuves} className="mt-3" /> : null}
      <p className="mt-2 max-w-prose text-ink-soft">
        {event.detail ? `${event.detail} ` : ""}
        {eventPlace(event)}.
      </p>
      {linked.length ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {linked.map((t) => (
            <Button key={t.id} asChild variant={t.status === "registrations_open" ? "default" : "outline"}>
              {t.status === "registrations_open" ? (
                <Link to="/concours/$id/inscription" params={{ id: t.id }}>
                  Inscrire une équipe{linked.length > 1 ? ` : ${t.name}` : ""}
                </Link>
              ) : (
                <Link to="/concours/$id" params={{ id: t.id }}>
                  Voir {t.name}
                </Link>
              )}
            </Button>
          ))}
        </div>
      ) : event.kind === "concours" && !past ? (
        <p className="mt-3 font-medium">Les inscriptions ne sont pas encore ouvertes.</p>
      ) : null}
    </>
  );
}
