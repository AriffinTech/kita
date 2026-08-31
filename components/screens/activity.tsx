"use client";

import { format, parseISO } from "date-fns";
import type { Person, Place } from "@/lib/types";

interface ActivityProps {
  recent: { p: Place; v: Place["visits"][number] }[];
  people: Person[];
}

export function Activity({ recent, people }: ActivityProps) {
  return (
    <section>
      <div className="eyebrow">A useful shared history.</div>
      <h1 className="page-title">Activity</h1>

      {recent.length === 0 && (
        <div className="empty-state">
          <p className="muted">Once you save a food memory, your activity will show here.</p>
        </div>
      )}

      {recent.map(({ p, v }, i) => (
        <div className="info-row" key={v.id}>
          <span>
            {people[i % 2].name} added {i ? "a food memory" : "a new visit"} at {p.name}.
          </span>
          <span className="meta">{format(parseISO(v.date), "d MMM")}</span>
        </div>
      ))}
    </section>
  );
}
