import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TERRAIN } from "@/lib/season";

const q = encodeURIComponent(TERRAIN.address);

export function TerrainLinks() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button asChild>
        <a href={`https://www.google.com/maps/dir/?api=1&destination=${q}`} target="_blank" rel="noreferrer">
          <MapPin aria-hidden /> Itinéraire Google Maps
        </a>
      </Button>
      <Button asChild variant="outline">
        <a href={`https://waze.com/ul?q=${q}&navigate=yes`} target="_blank" rel="noreferrer">
          Waze
        </a>
      </Button>
      <Button asChild variant="outline">
        <a href={`https://maps.apple.com/?daddr=${q}`} target="_blank" rel="noreferrer">
          Plans
        </a>
      </Button>
    </div>
  );
}
