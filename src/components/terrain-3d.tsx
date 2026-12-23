import { Minus, Plus, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { CourtScene } from "@/components/court-scene";
import { SceneButton } from "@/components/scene-button";
import type { SceneHandle } from "@/lib/three/terrain-scene";

type Throw = { left: number; last: number | null; best: number | null };

/** Échelle du jeu : les boules sont grossies environ neuf fois. */
const cm = (d: number) => `${Math.round((d / 9) * 100)} cm`;

export function Terrain3D() {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<SceneHandle | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "off">("loading");
  const [t, setT] = useState<Throw>({ left: 6, last: null, best: null });

  useEffect(() => {
    let dead = false;
    void (async () => {
      try {
        const { mountTerrain } = await import("@/lib/three/terrain-scene");
        if (dead || !host.current) return;
        const h = await mountTerrain(host.current, { onThrow: setT });
        if (dead) return h.dispose();
        scene.current = h;
        setState("ready");
      } catch (err) {
        console.warn("[pbp] maquette 3D indisponible", err);
        if (!dead) setState("off");
      }
    })();
    return () => {
      dead = true;
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  if (state === "off") {
    return (
      <div className="gravier grid h-72 place-items-center">
        <CourtScene />
      </div>
    );
  }

  return (
    <div>
      <div className="relative overflow-hidden bg-[#e9edf0]">
        <div ref={host} className="h-[min(74vh,38rem)] min-h-[26rem] w-full" />
        {state === "loading" ? (
          <p className="absolute inset-0 grid place-items-center text-lg text-ink-soft">Mise en place du terrain…</p>
        ) : (
          <>
            <p aria-live="polite" className="absolute top-3 left-3 max-w-[17rem] rounded-md bg-ink px-4 py-2.5 text-white sm:top-4 sm:left-4">
              {t.best === null ? (
                <>Touchez la piste au cercle rouge pour lancer une boule vers le cochonnet.</>
              ) : (
                <>
                  <span className="block font-display text-3xl">{cm(t.last ?? t.best)}</span>
                  {t.left ? `Meilleure boule à ${cm(t.best)}. Encore ${t.left} à jouer.` : `Mène terminée, meilleure boule à ${cm(t.best)}.`}
                </>
              )}
            </p>
            <div className="absolute right-3 bottom-3 flex gap-1.5 sm:right-4 sm:bottom-4">
              <SceneButton label="Rapprocher" onClick={() => scene.current?.zoom(0.8)}>
                <Plus />
              </SceneButton>
              <SceneButton label="Éloigner" onClick={() => scene.current?.zoom(1.25)}>
                <Minus />
              </SceneButton>
              <SceneButton label="Nouvelle mène" onClick={() => scene.current?.replay?.()}>
                <RotateCcw />
              </SceneButton>
            </div>
          </>
        )}
      </div>
      <div className="madrier" />
    </div>
  );
}
