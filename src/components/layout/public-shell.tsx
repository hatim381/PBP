import { Link, useRouterState } from "@tanstack/react-router";
import { CalendarDays, House, ListOrdered, MapPin, Menu, Radio, Trophy, Users } from "lucide-react";
import { useState, type ReactNode } from "react";
import { AuthSlot } from "@/components/auth-slot";
import { Wordmark } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { TERRAIN } from "@/lib/season";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/calendrier", label: "Calendrier" },
  { to: "/concours", label: "Concours" },
  { to: "/resultats", label: "Résultats" },
  { to: "/terrain", label: "Le terrain" },
  { to: "/association", label: "Le club" },
] as const;

const DOCK = [
  { to: "/", label: "Accueil", icon: House },
  { to: "/calendrier", label: "Calendrier", icon: CalendarDays },
  { to: "/concours", label: "Concours", icon: Trophy },
  { to: "/resultats", label: "Résultats", icon: ListOrdered },
  { to: "/terrain", label: "Terrain", icon: MapPin },
] as const;

const DOCK_CONCOURS = [
  { to: "/", label: "Accueil", icon: House, match: "" },
  { to: "/concours/$id", label: "Fiche", icon: Trophy, match: "" },
  { to: "/concours/$id/live", label: "Direct", icon: Radio, match: "/live" },
  { to: "/concours/$id/classement", label: "Classement", icon: ListOrdered, match: "/classement" },
  { to: "/concours/$id/equipe", label: "Mon équipe", icon: Users, match: "/equipe" },
] as const;

export function PublicShell({ children, tournamentId }: { children: ReactNode; tournamentId?: string }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);
  const dockClass = (active: boolean) =>
    cn(
      "flex min-h-15 flex-col items-center justify-center gap-1 border-t-3 px-1 text-xs font-medium",
      active ? "border-volet text-volet" : "border-transparent text-ink-soft",
    );

  return (
    <div className="flex min-h-dvh flex-col bg-gravel text-ink">
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:bg-volet focus:px-4 focus:py-3 focus:text-white"
      >
        Aller au contenu
      </a>
      <header className="sticky top-0 z-40 border-b border-line bg-chalk">
        <div className="mx-auto flex h-17 max-w-6xl items-center justify-between gap-3 px-4">
          <Link to="/" className="shrink-0" aria-label="Pétanque Bohra Paris, accueil">
            <Wordmark compact />
          </Link>
          <nav className="hidden items-stretch gap-6 self-stretch lg:flex" aria-label="Navigation principale">
            {NAV.map((item) => {
              const active = pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "flex items-center border-y-3 border-transparent text-lg font-medium",
                    active ? "border-b-volet text-volet" : "text-ink hover:text-volet",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-2">
            <AuthSlot />
            <Sheet open={open} onOpenChange={setOpen}>
              <Button size="icon" variant="ghost" className="lg:hidden" onClick={() => setOpen(true)} aria-label="Ouvrir le menu">
                <Menu className="size-6!" />
              </Button>
              <SheetContent side="right">
                <div className="px-5 pt-14">
                  <Wordmark />
                  <nav className="mt-8 flex flex-col" aria-label="Menu mobile">
                    {[
                      ...NAV,
                      { to: "/inscriptions", label: "Inscrire une équipe" } as const,
                      { to: "/ag", label: "Assemblée générale" } as const,
                      { to: "/paiement", label: "Payer par virement" } as const,
                    ].map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setOpen(false)}
                        className="border-b border-line py-3.5 text-lg font-medium"
                      >
                        {item.label}
                      </Link>
                    ))}
                    <Link to="/app" onClick={() => setOpen(false)} className="py-3.5 text-lg font-medium text-volet">
                      Espace organisateur
                    </Link>
                  </nav>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
      <main id="contenu" className="flex-1">
        {children}
      </main>
      <footer className="mt-16 bg-volet-deep pb-20 text-white lg:pb-0">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-[1fr_auto]">
          <div>
            <p className="font-display text-3xl">Pétanque Bohra Paris</p>
            <p className="mt-2 max-w-md text-white/85">
              On joue au {TERRAIN.address}, sur le terrain du club Ozoir Pétanque.
            </p>
          </div>
          <nav className="grid grid-cols-2 gap-x-10 gap-y-2 self-start" aria-label="Pied de page">
            {[...NAV, { to: "/inscriptions", label: "Inscriptions" } as const, { to: "/paiement", label: "Payer par virement" } as const, { to: "/ag", label: "Assemblée générale" } as const, { to: "/app", label: "Organisateurs" } as const].map(
              (item) => (
                <Link key={item.to} to={item.to} className="underline-offset-4 hover:underline">
                  {item.label}
                </Link>
              ),
            )}
          </nav>
        </div>
      </footer>
      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-chalk pb-[env(safe-area-inset-bottom)] lg:hidden"
        aria-label="Raccourcis"
      >
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          {tournamentId
            ? DOCK_CONCOURS.map((d) => {
                const base = `/concours/${tournamentId}`;
                const active = d.to === "/" ? false : d.match ? pathname.endsWith(d.match) : pathname === base;
                return (
                  <li key={d.to}>
                    <Link to={d.to} params={{ id: tournamentId }} className={dockClass(active)}>
                      <d.icon className="size-5" aria-hidden />
                      {d.label}
                    </Link>
                  </li>
                );
              })
            : DOCK.map((d) => (
                <li key={d.to}>
                  <Link to={d.to} className={dockClass(d.to === "/" ? pathname === "/" : pathname.startsWith(d.to))}>
                    <d.icon className="size-5" aria-hidden />
                    {d.label}
                  </Link>
                </li>
              ))}
        </ul>
      </nav>
    </div>
  );
}
