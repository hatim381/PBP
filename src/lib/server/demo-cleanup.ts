import { getSql } from "@/lib/db";
import { asPgTextArray } from "@/lib/utils";

/** Concours fictifs livrés avec la première version du site. */
export const DEMO_TOURNAMENTS = asPgTextArray(["t-gp-2026", "t-open-2026", "t-challenge-2026", "t-automne-2025"]);
/** Les 32 joueurs fictifs, de pl-01 à pl-32. */
const DEMO_PLAYERS = asPgTextArray(Array.from({ length: 32 }, (_, i) => `pl-${String(i + 1).padStart(2, "0")}`));

let done: Promise<void> | null = null;

/**
 * Supprime les données de démonstration de la base, en production seulement :
 * une préversion peut partager la même base que le site en ligne.
 * Sans effet une fois le ménage fait. Un joueur fictif rattaché à une vraie
 * équipe est conservé.
 */
export function removeDemoData(): Promise<void> {
  if (process.env.VERCEL_ENV !== "production") return Promise.resolve();
  done ??= purge().catch((err) => {
    done = null;
    console.error("[pbp] nettoyage des données de démo", err);
  });
  return done;
}

export async function purge(): Promise<void> {
  const sql = await getSql();
  await sql`delete from tournaments where id = any(${DEMO_TOURNAMENTS}::text[])`;
  await sql`
    delete from players p
    where p.id = any(${DEMO_PLAYERS}::text[])
      and p.license_number like '751234%'
      and p.user_id is null
      and not exists (select 1 from team_players tp where tp.player_id = p.id)
  `;
}
