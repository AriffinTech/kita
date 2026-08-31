"use client";

import type { Place } from "@/lib/types";
import { placeScore } from "@/lib/types";
import Image from "next/image";

interface PlaceTileProps {
  place: Place;
  subtitle?: string;
  onClick: () => void;
  /** Aspect ratio class override — defaults to 4/5 */
  aspect?: "portrait" | "square" | "landscape";
}

export function PlaceTile({ place, subtitle, onClick, aspect = "portrait" }: PlaceTileProps) {
  const score = placeScore(place);
  const aspectClass = aspect === "square" ? "tile-img--square" : aspect === "landscape" ? "tile-img--landscape" : "";

  return (
    <button className="place-tile" onClick={onClick}>
      <div className={`tile-img-wrap ${aspectClass}`}>
        <Image
          src={place.image}
          alt={`${place.name} — ${place.area}`}
          fill
          sizes="(max-width: 760px) 78vw, 28vw"
          className="tile-img"
        />
      </div>
      <div className="tile-line">
        <strong>{place.name}</strong>
        {score && <span>{score} ★</span>}
      </div>
      <div className="meta">
        {place.area} ·{" "}
        {subtitle || `${place.category} · ${place.visits.length} visit${place.visits.length === 1 ? "" : "s"}`}
      </div>
    </button>
  );
}
