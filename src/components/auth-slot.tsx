import { Link } from "@tanstack/react-router";
import { UserButton } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { Button } from "@/components/ui/button";

export function AuthSlot({ invert = false, inApp = false }: { invert?: boolean; inApp?: boolean }) {
  const { user, isPending } = useCurrentUserState();
  if (isPending) {
    return <div className="size-9 animate-pulse rounded-full bg-ink/7" />;
  }
  if (user) {
    return (
      <div className="flex items-center gap-2">
        {inApp ? (
          <UserButton />
        ) : (
          <Button asChild size="sm" variant={invert ? "invert" : "outline"}>
            <Link to="/app">Espace club</Link>
          </Button>
        )}
      </div>
    );
  }
  return (
    <Button asChild size="sm" variant={invert ? "invert" : "default"}>
      <Link to="/login">Connexion</Link>
    </Button>
  );
}
