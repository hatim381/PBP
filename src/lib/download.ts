import { toIcs, type SeasonEvent } from "@/lib/season";

export function downloadIcs(events: SeasonEvent[], filename: string): void {
  const url = URL.createObjectURL(new Blob([toIcs(events)], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
