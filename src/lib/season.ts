import type { TeamFormat } from "@/lib/engine/types";

/** Terrain où joue l'association. Il appartient à un autre club, Ozoir Pétanque. */
export const TERRAIN = {
  name: "Terrain d'Ozoir Pétanque",
  street: "16 rue Louis Armand",
  city: "77330 Ozoir-la-Ferrière",
  address: "16 rue Louis Armand, 77330 Ozoir-la-Ferrière",
} as const;

export type EventKind = "concours" | "ligue" | "entrainement" | "club" | "ozoir" | "miqaat";

export type Epreuve = { public: "Hommes" | "Femmes" | "Mixte"; format: TeamFormat };

export type SeasonEvent = {
  id: string;
  /** AAAA-MM-JJ */
  date: string;
  end?: string;
  time?: string;
  kind: EventKind;
  title: string;
  detail?: string;
  /** Renseigné seulement quand on ne joue pas à Ozoir. */
  place?: string;
  epreuves?: Epreuve[];
};

export const KIND_LABELS: Record<EventKind, string> = {
  concours: "Concours",
  ligue: "Ligue PBP",
  entrainement: "Entraînement",
  club: "Vie du club",
  ozoir: "Concours du club d'Ozoir",
  miqaat: "Miqaat",
};

export const FORMAT_PLURAL: Record<TeamFormat, string> = {
  tete_a_tete: "Tête-à-tête",
  doublette: "Doublettes",
  doublette_mixte: "Doublettes mixtes",
  triplette: "Triplettes",
  triplette_mixte: "Triplettes mixtes",
};

const entrainement = (date: string): SeasonEvent => ({
  id: `entrainement-${date}`,
  date,
  kind: "entrainement",
  title: "Entraînement",
});

const ligue = (n: number, date: string): SeasonEvent => ({
  id: `ligue-${n}`,
  date,
  kind: "ligue",
  title: n === 1 ? "1re Ligue PBP" : `${n}e Ligue PBP`,
});

/** Calendrier PBP 2027, de janvier à début juillet. */
export const SEASON: SeasonEvent[] = [
  entrainement("2027-01-08"),
  {
    id: "ag-2027",
    date: "2027-01-15",
    time: "19:30",
    kind: "club",
    title: "Assemblée générale",
    detail: "Comptes 2026 et dîner, pour les membres. Inscription par le sondage du groupe WhatsApp.",
    place: "Mawaid Masdjeed",
  },
  entrainement("2027-01-29"),
  entrainement("2027-02-13"),
  entrainement("2027-02-20"),
  entrainement("2027-02-26"),
  entrainement("2027-03-12"),
  {
    id: "concours-1",
    date: "2027-03-14",
    kind: "concours",
    title: "Concours n° 1, Eid ul Fitr",
    detail: "Communautaire, équipes constituées.",
    epreuves: [
      { public: "Hommes", format: "triplette" },
      { public: "Femmes", format: "doublette" },
    ],
  },
  entrainement("2027-03-19"),
  {
    id: "tulear-15",
    date: "2027-03-24",
    end: "2027-03-28",
    kind: "club",
    title: "15e édition, Tuléar",
    detail: "Grillade party le 24, soirée d'ouverture le 25, puis trois jours de jeu.",
    place: "Tuléar, Madagascar",
  },
  ligue(1, "2027-04-09"),
  {
    id: "ozoir-avril",
    date: "2027-04-11",
    time: "14:30",
    kind: "ozoir",
    title: "Ozoir Promotion AB",
    detail: "Triplettes.",
  },
  {
    id: "concours-2",
    date: "2027-04-18",
    kind: "concours",
    title: "Concours n° 2",
    detail: "Communautaire, équipes constituées.",
    epreuves: [{ public: "Mixte", format: "doublette_mixte" }],
  },
  {
    id: "concours-3-vendredi",
    date: "2027-04-23",
    kind: "concours",
    title: "Concours n° 3, vendredi",
    detail: "Intercommunautaire, équipes constituées. Suite le dimanche 25.",
    epreuves: [{ public: "Hommes", format: "triplette" }],
  },
  {
    id: "concours-3",
    date: "2027-04-25",
    kind: "concours",
    title: "Concours n° 3",
    detail: "Intercommunautaire, équipes constituées.",
    epreuves: [
      { public: "Hommes", format: "triplette" },
      { public: "Femmes", format: "doublette" },
    ],
  },
  ligue(2, "2027-04-30"),
  {
    id: "concours-4",
    date: "2027-05-16",
    kind: "concours",
    title: "Concours n° 4",
    detail: "Communautaire, équipes constituées.",
    epreuves: [{ public: "Mixte", format: "triplette_mixte" }],
  },
  ligue(3, "2027-05-21"),
  ligue(4, "2027-05-28"),
  {
    id: "concours-5",
    date: "2027-05-30",
    kind: "concours",
    title: "Concours n° 5",
    detail: "Communautaire.",
    epreuves: [
      { public: "Hommes", format: "tete_a_tete" },
      { public: "Femmes", format: "tete_a_tete" },
    ],
  },
  ligue(5, "2027-06-18"),
  ligue(6, "2027-06-25"),
  {
    id: "ozoir-juin",
    date: "2027-06-27",
    time: "14:30",
    kind: "ozoir",
    title: "Ozoir Promotion AB",
    detail: "Doublettes.",
  },
  {
    id: "concours-6",
    date: "2027-07-04",
    kind: "concours",
    title: "Concours n° 6, Interclub Ozoir",
    detail: "Équipes constituées.",
    epreuves: [
      { public: "Hommes", format: "doublette" },
      { public: "Femmes", format: "doublette" },
    ],
  },
];

const miqaat = (date: string, title: string, detail?: string, time?: string): SeasonEvent => ({
  id: `miqaat-${date}`,
  date,
  kind: "miqaat",
  title,
  detail,
  time,
});

/** Miqaats de janvier à juin 2027, repris du calendrier détaillé. Ils n'ont pas lieu au terrain. */
export const MIQAATS: SeasonEvent[] = [
  miqaat("2027-01-02", "Urs Mubarak Syedna Abdulqadir Najmuddin", "Urs Majlis.", "19:00"),
  miqaat("2027-01-03", "Lailat ul Me'raj", "Vasheq Raat."),
  miqaat("2027-01-04", "Yawm ul Mab'as", "Waaz Majlis. Rozu.", "15:30"),
  miqaat("2027-01-21", "Vasheq Raat"),
  miqaat("2027-01-22", "Shab e Baraat", "Darees.", "19:45"),
  miqaat("2027-01-28", "Urs Mubarak Maulatona Hurratul Maleka", "Urs Majlis.", "19:45"),
  miqaat("2027-02-06", "1er jour de Ramzane"),
  miqaat("2027-02-21", "Vasheq Raat", "Bihori Niyaz baad."),
  miqaat("2027-02-23", "Vasheq Raat", "Bihori Niyaz baad."),
  miqaat("2027-02-24", "Shahadat Maulana Ali", "Waaz Majlis."),
  miqaat("2027-02-25", "Vasheq Raat", "Bihori Niyaz baad."),
  miqaat("2027-02-27", "Lailat ul Qadr"),
  miqaat("2027-02-28", "84e Milad Dai Zaman"),
  miqaat("2027-03-04", "Anbiya na namo ni tasbih"),
  miqaat("2027-03-05", "Akhir Jumoa", "Anbiya na namo ni tasbih."),
  miqaat("2027-03-06", "Vasheq Raat", "30mi Raat Bihori. Anbiya na namo ni tasbih."),
  miqaat("2027-03-07", "Eid ni Raat", "Vasheq Raat."),
  miqaat("2027-03-08", "Eid ul Fitr", "Salat ul Fajr."),
  miqaat("2027-03-22", "Darees", undefined, "19:08"),
  miqaat("2027-04-02", "Urs Mubarak Syedi Abdulqadir Hakimuddin", "Urs Majlis.", "20:24"),
  miqaat("2027-04-17", "Urs Mubarak Syedna Abdeali Saifuddin et Syedna Abdul Tayeb Zakiuddin", "Urs Majlis.", "18:30"),
  miqaat("2027-04-21", "Darees", undefined, "20:00"),
  miqaat("2027-04-24", "Urs Mubarak Syedna Idris Imaduddin", "Urs Majlis.", "18:30"),
  miqaat("2027-05-01", "Milad Syedna Taher Saifuddin", "Milad Majlis.", "19:45"),
  miqaat("2027-05-14", "Yawme Arafa", "Salaat Zohr/Asr à 13h47. Vasheq Raat."),
  miqaat("2027-05-15", "Eid ul Adha", "Salaat al Fajr.", "05:45"),
  miqaat("2027-05-23", "Eid Ghadir-e-Khum", "Salaat uz Zawaal à 13h47, Waaz-Misaq Majlis à 19h30."),
  miqaat("2027-06-04", "Moharram-ul-Haram 1449H", "Pehli Raat."),
  miqaat("2027-06-05", "Saal Mubarak 1449H"),
  miqaat("2027-06-06", "Waaz 1"),
  miqaat("2027-06-07", "Waaz 2"),
  miqaat("2027-06-08", "Waaz 3"),
  miqaat("2027-06-09", "Waaz 4"),
  miqaat("2027-06-10", "Waaz 5"),
  miqaat("2027-06-11", "Waaz 6"),
  miqaat("2027-06-12", "Waaz 7"),
  miqaat("2027-06-13", "Tasu", "Lailat e Ashura."),
  miqaat("2027-06-14", "Yawme Ashura"),
  miqaat("2027-06-16", "Suyum Imam Hussain AS", "Majlis."),
  miqaat("2027-06-20", "Urs Mubarak Syedna Hatim Bin Ibrahim RA", "Urs Majlis.", "19:45"),
];

export const ALL_EVENTS: SeasonEvent[] = [...SEASON, ...MIQAATS].sort((a, b) => a.date.localeCompare(b.date));

/** Coordonnées pour les virements, telles que sur le RIB de l'association. */
export const RIB = { holder: "Pétanque Bohra Paris", iban: "FR76 1027 8061 3500 0217 3150 166", bic: "CMCIFR2A" } as const;

/** Assemblée générale : le contenu de l'invitation. */
export const AG = {
  id: "ag-2027",
  date: "2027-01-15",
  place: "Mawaid Masdjeed",
  menu: [
    { t: "Entrée", d: "Samossas" },
    { t: "Plat", d: "Ravitoto accompagné de riz" },
    { t: "Dessert", d: "Tiramisu" },
    { t: "Boissons", d: null },
  ],
} as const;

/** Ce que l'on sait de la saison 2026 (calendrier d'avril à juin, inscriptions). Aucun score n'a été conservé. */
export const SEASON_2026: { date: string; title: string; detail: string; teams?: number }[] = [
  { date: "18 octobre", title: "Open en doublettes", detail: "17 équipes hommes, 14 mixtes et 3 femmes.", teams: 34 },
  { date: "juillet", title: "Concours en triplettes mixtes", detail: "8 poules, puis concours général et concours honneur.", teams: 27 },
  { date: "28 juin", title: "Concours n°\u00a06", detail: "Communautaire, triplettes mixtes (2 + 1)." },
  { date: "7 juin", title: "Concours n°\u00a05, Interclub Ozoir", detail: "Doublettes hommes et doublettes femmes." },
  { date: "24 mai", title: "Concours TPM", detail: "Communautaire, doublettes mixtes." },
  { date: "8 au 10 mai", title: "IDP 5", detail: "Soirée d'ouverture le 7 mai." },
  { date: "3 mai", title: "Ozoir Promotion AB", detail: "Doublettes, organisé par le club d'Ozoir." },
  { date: "17 et 19 avril", title: "Concours n°\u00a04", detail: "Intercommunautaire, triplettes hommes et doublettes femmes." },
];

/** Date du jour à Paris, au format AAAA-MM-JJ. */
export function todayInParis(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(now);
}

export const isPast = (e: SeasonEvent, today: string) => (e.end ?? e.date) < today;

export function nextEvent(today: string, kind?: EventKind): SeasonEvent | null {
  return SEASON.find((e) => !isPast(e, today) && (!kind || e.kind === kind)) ?? null;
}

const at = (iso: string) => new Date(`${iso}T12:00:00Z`);
const fmt = (iso: string, o: Intl.DateTimeFormatOptions) =>
  at(iso).toLocaleDateString("fr-FR", { timeZone: "UTC", ...o });

/** « dimanche 14 mars », ou « du 24 au 28 mars » pour un événement sur plusieurs jours. */
export function eventDate(e: SeasonEvent): string {
  if (e.end) return `du ${Number(e.date.slice(8))} au ${fmt(e.end, { day: "numeric", month: "long" })}`;
  return fmt(e.date, { weekday: "long", day: "numeric", month: "long" }).replace(/ 1 /, " 1er ");
}

export const monthLabel = (ym: string) => fmt(`${ym}-01`, { month: "long" });
export const weekdayShort = (iso: string) => fmt(iso, { weekday: "short" }).replace(".", "");
export const monthShort = (iso: string) => fmt(iso, { month: "short" }).replace(".", "");
export const daysInMonth = (ym: string) =>
  new Date(Date.UTC(Number(ym.slice(0, 4)), Number(ym.slice(5, 7)), 0)).getUTCDate();

export function byMonth(events: SeasonEvent[]): { ym: string; events: SeasonEvent[] }[] {
  const map = new Map<string, SeasonEvent[]>();
  for (const e of events) {
    const ym = e.date.slice(0, 7);
    map.set(ym, [...(map.get(ym) ?? []), e]);
  }
  return [...map].map(([ym, list]) => ({ ym, events: list }));
}

export const eventPlace = (e: SeasonEvent) => e.place ?? (e.kind === "miqaat" ? null : TERRAIN.name);

const icsText = (s: string) => s.replace(/([\\;,])/g, "\\$1");
const compact = (iso: string) => iso.replaceAll("-", "");

/** Fichier .ics lisible par Agenda Google, Apple et Outlook. */
export function toIcs(events: SeasonEvent[]): string {
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//PBP//Calendrier//FR", "X-WR-CALNAME:Pétanque Bohra Paris"];
  for (const e of events) {
    const last = at(e.end ?? e.date);
    last.setUTCDate(last.getUTCDate() + 1);
    const epreuves = (e.epreuves ?? []).map((x) => `${FORMAT_PLURAL[x.format]} (${x.public.toLowerCase()})`).join(", ");
    lines.push(
      "BEGIN:VEVENT",
      `UID:${e.id}@pbp-concours`,
      "DTSTAMP:20261223T000000Z",
      `DTSTART;VALUE=DATE:${compact(e.date)}`,
      `DTEND;VALUE=DATE:${compact(last.toISOString().slice(0, 10))}`,
      `SUMMARY:${icsText(`${e.kind === "miqaat" ? "" : "PBP : "}${e.title}${e.time ? ` (${e.time.replace(":", "h")})` : ""}`)}`,
      `DESCRIPTION:${icsText([epreuves, e.detail].filter(Boolean).join(" - "))}`,
      `LOCATION:${icsText(e.place ?? (e.kind === "miqaat" ? "" : `${TERRAIN.name}, ${TERRAIN.address}`))}`,
      "END:VEVENT",
    );
  }
  return [...lines, "END:VCALENDAR"].join("\r\n");
}
