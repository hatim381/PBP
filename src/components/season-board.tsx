import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Minus, Plus, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { EpreuveList } from "@/components/epreuve-list";
import { Button } from "@/components/ui/button";
import {
  AG,
  ALL_EVENTS,
  MIQAATS,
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
import type { SceneHandle } from "@/lib/three/terrain-scene";
import type { ListedTournament } from "@/lib/server/api-public";
import { SceneButton } from "@/components/scene-button";
import { cn } from "@/lib/utils";

const LOOK: Record<EventKind, { boule: string; size: string }> = {
  concours: { boule: "boule-acier", size: "size-8 text-base sm:size-11 sm:text-xl" },
  ligue: { boule: "boule-bleue", size: "size-6 text-sm sm:size-8 sm:text-base" },
  entrainement: { boule: "boule-craie", size: "size-6 text-sm sm:size-7" },
  club: { boule: "boule-bois", size: "size-6 text-sm sm:size-8 sm:text-base" },
  ozoir: { boule: "boule-bois", size: "size-6 text-sm sm:size-8 sm:text-base" },
  miqaat: { boule: "pierre", size: "" },
};

const LEGEND: { kind: EventKind; label: string }[] = [
  { kind: "concours", label: "Concours" },
  { kind: "ligue", label: "Ligue PBP" },
  { kind: "entrainement", label: "Entraînement" },
  { kind: "club", label: "Autre rendez-vous" },
  { kind: "miqaat", label: "Miqaat" },
];

const MONTHS = byMonth(SEASON).map(({ ym }) => {
  const label = monthLabel(ym);
  return { ym, label: label.charAt(0).toUpperCase() + label.slice(1) };
});

/**
 * La saison sur la maquette du terrain : une piste par mois, une boule par
 * rendez-vous posée à sa date, une pierre verte par miqaat. Sans WebGL, le
 * même calendrier s'affiche à plat.
 */
export function SeasonBoard({ today, tournaments }: { today: string; tournaments: ListedTournament[] }) {
  const next = nextEvent(today, "concours") ?? SEASON[SEASON.length - 1]!;
  const [selectedId, setSelectedId] = useState(next.id);
  const [miqaats, setMiqaats] = useState(true);
  const [state, setState] = useState<"loading" | "ready" | "flat">("loading");
  const [tip, setTip] = useState<{ e: SeasonEvent; x: number; y: number } | null>(null);
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<SceneHandle | null>(null);

  const list = ALL_EVENTS.filter((e) => miqaats || e.kind !== "miqaat");
  const selected = ALL_EVENTS.find((e) => e.id === selectedId) ?? next;
  const index = list.findIndex((e) => e.id === selected.id);

  const pick = (id: string) => {
    setSelectedId(id);
    scene.current?.select?.(id);
  };
  const pickRef = useRef(pick);
  pickRef.current = pick;

  useEffect(() => {
    let dead = false;
    void (async () => {
      try {
        const { mountCalendar } = await import("@/lib/three/terrain-scene");
        if (dead || !host.current) return;
        const h = await mountCalendar(host.current, {
          months: MONTHS,
          events: ALL_EVENTS,
          nextId: isPast(next, today) ? null : next.id,
          selectedId: next.id,
          today,
          onSelect: (id) => pickRef.current(id),
          onHover: (id, x, y) => {
            const e = id ? ALL_EVENTS.find((v) => v.id === id) : null;
            setTip(e ? { e, x, y } : null);
          },
        });
        if (dead) return h.dispose();
        scene.current = h;
        setState("ready");
      } catch (err) {
        console.warn("[pbp] calendrier 3D indisponible, affichage à plat", err);
        if (!dead) setState("flat");
      }
    })();
    return () => {
      dead = true;
      scene.current?.dispose();
      scene.current = null;
    };
    // La scène est montée une fois ; les sélections passent par pick().
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const step = (d: number) => {
    const e = list[index < 0 ? 0 : index + d];
    if (e) pick(e.id);
  };

  return (
    <div>
      {state === "flat" ? (
        <FlatBoard today={today} selected={selected} next={next} onPick={pick} miqaats={miqaats} />
      ) : (
        <div className="relative overflow-hidden bg-[#e9edf0]">
          <div ref={host} className="h-[min(78vh,40rem)] min-h-[27rem] w-full" />
          {state === "loading" ? (
            <p className="absolute inset-0 grid place-items-center text-lg text-ink-soft">Mise en place du terrain…</p>
          ) : (
            <div className="absolute right-3 bottom-3 flex gap-1.5 sm:right-4 sm:bottom-4">
              <SceneButton label="Rapprocher" onClick={() => scene.current?.zoom(0.82)}>
                <Plus />
              </SceneButton>
              <SceneButton label="Éloigner" onClick={() => scene.current?.zoom(1.22)}>
                <Minus />
              </SceneButton>
              <SceneButton
                label="Revenir à la vue de départ et relancer les boules"
                onClick={() => {
                  scene.current?.reset();
                  scene.current?.replay?.();
                }}
              >
                <RotateCcw />
              </SceneButton>
            </div>
          )}
          {tip ? (
            <p
              className="pointer-events-none absolute z-10 w-max max-w-64 -translate-x-1/2 -translate-y-full rounded-md bg-ink px-3 py-1.5 text-white"
              style={{ left: tip.x, top: tip.y - 18 }}
            >
              <span className="block font-semibold">{tip.e.title}</span>
              {eventDate(tip.e)}
            </p>
          ) : null}
        </div>
      )}

      <div className="bg-chalk">
        <div className="mx-auto grid max-w-6xl gap-x-12 gap-y-6 px-4 py-7 md:grid-cols-[1fr_auto]">
          <div>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <Button variant="outline" size="icon" aria-label="Date précédente" disabled={index <= 0} onClick={() => step(-1)}>
                <ChevronLeft />
              </Button>
              <Button variant="outline" size="icon" aria-label="Date suivante" disabled={index >= list.length - 1} onClick={() => step(1)}>
                <ChevronRight />
              </Button>
              <label className="ml-2 flex min-h-11 cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  className="size-5 accent-miqaat"
                  checked={miqaats}
                  onChange={(e) => {
                    setMiqaats(e.target.checked);
                    scene.current?.showMiqaats?.(e.target.checked);
                    if (!e.target.checked && selected.kind === "miqaat") pick(next.id);
                  }}
                />
                Afficher les miqaats
              </label>
            </div>
            <div aria-live="polite" className="md:min-h-44">
              <EventDetail event={selected} today={today} tournaments={tournaments} isNext={selected.id === next.id} />
            </div>
          </div>
          <ul className="flex flex-wrap content-start gap-x-6 gap-y-2.5 text-base text-ink-soft md:w-48 md:flex-col">
            {LEGEND.map((l) => (
              <li key={l.kind} className="flex items-center gap-2.5">
                <span className={cn("size-4", l.kind === "miqaat" ? "" : "boule shadow-none", LOOK[l.kind].boule)} aria-hidden />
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

function FlatBoard({
  today,
  selected,
  next,
  onPick,
  miqaats,
}: {
  today: string;
  selected: SeasonEvent;
  next: SeasonEvent;
  onPick: (id: string) => void;
  miqaats: boolean;
}) {
  return (
    <div className="gravier" role="group" aria-label="Calendrier de la saison, une piste par mois">
      <div className="madrier" />
      {byMonth(SEASON).map(({ ym, events }) => {
        const days = daysInMonth(ym);
        return (
          <div key={ym}>
            <div className="mx-auto flex max-w-6xl items-center px-4">
              <p className="w-16 shrink-0 font-display text-xl first-letter:uppercase sm:w-28 sm:text-3xl">
                {monthLabel(ym)}
              </p>
              <div className="relative h-16 flex-1 sm:h-[4.75rem]">
                {miqaats
                    ? MIQAATS.filter((m) => m.date.startsWith(ym)).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          aria-label={`${eventDate(m)}, miqaat, ${m.title}`}
                          aria-pressed={selected.id === m.id}
                          onClick={() => onPick(m.id)}
                          style={{ left: `${((Number(m.date.slice(8)) - 0.5) / days) * 100}%` }}
                          className={cn(
                            "pierre absolute top-0.5 size-2.5 -translate-x-1/2 sm:size-4",
                            selected.id === m.id && "scale-150",
                          )}
                        />
                      ))
                    : null}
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
                      onClick={() => onPick(e.id)}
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
        {event.kind === "miqaat" ? "Miqaat. " : ""}
        {event.detail ? `${event.detail} ` : ""}
        {eventPlace(event) ? `${eventPlace(event)}.` : ""}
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
      ) : event.id === AG.id && !past ? (
        <Button asChild className="mt-4">
          <Link to="/ag">Voir l'invitation</Link>
        </Button>
      ) : event.kind === "concours" && !past ? (
        <p className="mt-3 font-medium">Les inscriptions ne sont pas encore ouvertes.</p>
      ) : null}
    </>
  );
}
