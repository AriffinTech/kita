"use client";

import { PlaceTile } from "@/components/ui/place-tile";
import type { JournalState, Place } from "@/lib/types";

interface PlacesProps {
  state: JournalState;
  filter: string;
  setFilter: (f: string) => void;
  search: string;
  setSearch: (s: string) => void;
  openPlace: (p: Place) => void;
}

export function Places({ state, filter, setFilter, search, setSearch, openPlace }: PlacesProps) {
  const items = state.places.filter(
    (p) =>
      (filter === "All" ||
        (filter === "Visited" && p.visits.length) ||
        (filter === "Favourites" && p.favouriteBy.length)) &&
      `${p.name} ${p.area} ${p.cuisine}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <section>
      <div className="eyebrow">Everywhere we've eaten together.</div>
      <h1 className="page-title">Our Places</h1>

      <div className="search-wrap">
        <input
          className="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search places, dishes, areas…"
          aria-label="Search places"
        />
        {search && (
          <button
            className="search-clear"
            onClick={() => setSearch("")}
            aria-label="Clear search"
          >
            ×
          </button>
        )}
      </div>

      <div className="chips" role="tablist" aria-label="Filter places">
        {["All", "Visited", "Favourites"].map((x) => (
          <button
            className={`chip ${filter === x ? "active" : ""}`}
            onClick={() => setFilter(x)}
            key={x}
            role="tab"
            aria-selected={filter === x}
          >
            {x}
          </button>
        ))}
      </div>

      <div className="place-grid">
        {items.map((p) => (
          <PlaceTile key={p.id} place={p} onClick={() => openPlace(p)} aspect="square" />
        ))}
      </div>

      {!items.length && (
        <div className="empty">
          <p>No places match that search.</p>
          {search && (
            <button className="text-link" onClick={() => setSearch("")}>
              Clear search
            </button>
          )}
        </div>
      )}
    </section>
  );
}
