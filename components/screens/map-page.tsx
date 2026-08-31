"use client";

import { MapPin } from "lucide-react";
import type { Place } from "@/lib/types";

interface MapPageProps {
  places: Place[];
  openPlace: (p: Place) => void;
}

export function MapPage({ places, openPlace }: MapPageProps) {
  return (
    <section>
      <div className="eyebrow">A secondary way to browse.</div>
      <h1 className="page-title">Map</h1>

      <div className="map" role="img" aria-label={`Map showing ${places.length} places`}>
        {places.map((p, i) => (
          <button
            className="pin"
            style={{ left: `${18 + i * 23}%`, top: `${28 + (i % 2) * 30}%` }}
            onClick={() => openPlace(p)}
            key={p.id}
            aria-label={`${p.name} — ${p.area}`}
          >
            <span>
              <MapPin size={18} />
            </span>
          </button>
        ))}
      </div>

      <p className="meta" style={{ marginTop: "var(--space-md)" }}>
        Pins are ready for MapLibre once a production map style URL is configured.
      </p>
    </section>
  );
}
