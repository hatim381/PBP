import type { ReactNode } from "react";

export function SceneButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="relief relief-clair grid size-11 place-items-center rounded-md bg-chalk text-ink hover:text-volet [&_svg]:size-5"
    >
      {children}
    </button>
  );
}
