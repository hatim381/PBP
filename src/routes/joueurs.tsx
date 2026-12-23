import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";
import { PublicShell } from "@/components/layout/public-shell";
import { Input } from "@/components/ui/input";
import { listPlayersPublic } from "@/lib/server/api-public";
import { fullName, initials } from "@/lib/utils";

export const Route = createFileRoute("/joueurs")({ component: JoueursPublic });

function JoueursPublic() {
  const [q, setQ] = useState("");
  const list = useQuery({
    queryKey: ["players-public", q],
    queryFn: () => listPlayersPublic({ data: { q } }),
  });

  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="mt-2 font-display text-4xl">Joueurs</h1>
        <div className="relative mt-6 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-soft" />
          <Input
            className="pl-9"
            placeholder="Rechercher un joueur"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(list.data ?? []).map((p) => (
            <div key={p.id} className="flex items-center gap-3 rounded-2xl border border-line bg-chalk p-4">
              <span className="grid size-11 place-items-center rounded-full bg-volet/10 font-display text-sm text-volet">
                {initials(p.firstName, p.lastName)}
              </span>
              <div className="min-w-0">
                <p className="truncate font-medium">{fullName(p.firstName, p.lastName)}</p>
                <p className="truncate text-xs text-ink-soft">{p.club ?? "Club libre"}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </PublicShell>
  );
}
