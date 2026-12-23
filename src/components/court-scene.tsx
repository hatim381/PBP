import { cn } from "@/lib/utils";

/** Une piste vide vue du dessus : deux madriers, trois boules et le cochonnet. */
export function CourtScene({ className }: { className?: string }) {
  return (
    <div className={cn("w-full max-w-sm", className)} aria-hidden>
      <div className="madrier" />
      <div className="gravier relative h-24">
        <span className="boule boule-acier absolute left-[58%] top-[26%] size-9" />
        <span className="boule boule-acier absolute left-[70%] top-[52%] size-9" />
        <span className="boule boule-bleue absolute left-[46%] top-[50%] size-9" />
        <span className="cochonnet absolute left-[66%] top-[70%] size-3.5" />
      </div>
      <div className="madrier" />
    </div>
  );
}
