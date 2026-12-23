import { Toaster as Sonner } from "sonner";

export function Toaster() {
  return (
    <Sonner
      theme="dark"
      toastOptions={{
        classNames: {
          toast: "bg-chalk text-ink border border-line shadow-panel",
        },
      }}
    />
  );
}
