"use client";

import type { JournalState } from "@/lib/types";

interface UsProps {
  state: JournalState;
  onPage: (screen: string) => void;
}

export function Us({ state, onPage }: UsProps) {
  const visits = state.places.flatMap((p) => p.visits);
  const totalPhotos = visits.reduce((n, v) => n + v.photos.length, 0);

  return (
    <section>
      <div className="people">
        {state.people.map((p) => (
          <div className={`avatar ${p.tone}`} key={p.id}>
            {p.initials}
          </div>
        ))}
      </div>
      <h1 className="page-title">Us</h1>
      <p className="muted">A small archive, growing one meal at a time.</p>

      <div className="info-row">
        <span>Places</span>
        <strong>{state.places.length}</strong>
      </div>
      <div className="info-row">
        <span>Visits</span>
        <strong>{visits.length}</strong>
      </div>
      <div className="info-row">
        <span>Photos</span>
        <strong>{totalPhotos}</strong>
      </div>

      <section className="section">
        <h2>More of us</h2>
        {(
          [
            ["Memories", "memories"],
            ["Food Awards", "activity"],
            ["2026 Food Wrapped", "decide"],
          ] as const
        ).map(([label, page]) => (
          <button className="info-row info-row--clickable" key={label} onClick={() => onPage(page)}>
            <span>{label}</span>
            <span>→</span>
          </button>
        ))}
      </section>
    </section>
  );
}
