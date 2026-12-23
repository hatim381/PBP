import { listTournaments, type ListedTournament } from "@/lib/server/api-public";

/** Liste des concours pour les chargeurs de page : une panne serveur ne doit pas masquer le calendrier. */
export async function safeListTournaments(): Promise<ListedTournament[]> {
  try {
    return await listTournaments();
  } catch (err) {
    console.error("[pbp] liste des concours indisponible", err);
    return [];
  }
}
