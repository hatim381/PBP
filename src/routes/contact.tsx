import { createFileRoute, redirect } from "@tanstack/react-router";

/** L'ancienne page Contact ne contenait que l'adresse : elle mène au terrain. */
export const Route = createFileRoute("/contact")({
  beforeLoad: () => {
    throw redirect({ to: "/terrain" });
  },
});
