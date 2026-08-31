"use client";

import { format, parseISO } from "date-fns";
import Image from "next/image";
import type { Place } from "@/lib/types";

interface MemoriesProps {
  recent: { p: Place; v: Place["visits"][number] }[];
  openVisit: (v: Place["visits"][number]) => void;
}

export function Memories({ recent, openVisit }: MemoriesProps) {
  return (
    <section>
      <div className="eyebrow">A photo-led archive of every food date.</div>
      <h1 className="page-title">Our Memories</h1>

      {recent.length === 0 && (
        <div className="empty-state">
          <p className="muted">Your memory archive will grow here — one meal at a time.</p>
        </div>
      )}

      {recent.map(({ p, v }) => (
        <article className="section" key={v.id}>
          <div className="eyebrow">{format(parseISO(v.date), "MMM yyyy").toUpperCase()}</div>
          <button className="place-tile memory-tile" onClick={() => openVisit(v)}>
            <div className="tile-img-wrap tile-img--landscape">
              <Image
                src={v.photos[0] || p.image}
                alt={`Memory at ${p.name}`}
                fill
                sizes="(max-width: 760px) 100vw, 600px"
                className="tile-img"
              />
            </div>
            <div className="tile-line">
              <strong>{p.name}</strong>
              <span>{format(parseISO(v.date), "d MMM")}</span>
            </div>
            <p className="meta">{`"${v.note}"`}</p>
          </button>
        </article>
      ))}
    </section>
  );
}
