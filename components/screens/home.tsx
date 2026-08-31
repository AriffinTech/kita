"use client";

import { format, parseISO } from "date-fns";
import Image from "next/image";
import { PlaceTile } from "@/components/ui/place-tile";
import type { Place, Person, WishlistItem } from "@/lib/types";

interface HomePageProps {
  person: Person;
  people: Person[];
  recent: { p: Place; v: Place["visits"][number] }[];
  wishlist: WishlistItem[];
  places: Place[];
  totalPhotos: number;
  openPlace: (p: Place) => void;
  openVisit: (v: Place["visits"][number]) => void;
  onPage: (screen: string) => void;
}

export function HomePage({
  person,
  people,
  recent,
  wishlist,
  places,
  totalPhotos,
  openPlace,
  openVisit,
  onPage,
}: HomePageProps) {
  const latest = recent[0];
  if (!latest) return <EmptyHome onPage={onPage} />;

  return (
    <>
      {/* ── Hero ── */}
      <section className="hero">
        <Image
          src={latest.v.photos[0] || latest.p.image}
          alt={`Latest food memory at ${latest.p.name}`}
          fill
          sizes="(max-width: 760px) 100vw, 1200px"
          priority
          className="hero__img"
        />
        <div className="hero-copy">
          <div className="eyebrow">{format(parseISO(latest.v.date), "EEEE, d MMMM yyyy")}</div>
          <h1>{latest.p.name}</h1>
          <p>{latest.v.note}</p>
          <button className="text-link" onClick={() => openVisit(latest.v)}>
            Read the memory →
          </button>
        </div>
      </section>

      {/* ── Recently ── */}
      <section className="section">
        <div className="section-head">
          <h2>Recently</h2>
          <button className="text-link" onClick={() => onPage("memories")}>
            All memories
          </button>
        </div>
        <div className="row-scroll">
          {recent.slice(0, 4).map(({ p, v }) => (
            <PlaceTile
              key={v.id}
              place={p}
              subtitle={format(parseISO(v.date), "d MMM yyyy")}
              onClick={() => openVisit(v)}
            />
          ))}
        </div>
      </section>

      {/* ── Where next? ── */}
      <section className="section">
        <div className="section-head">
          <h2>Where next?</h2>
          <button className="text-link" onClick={() => onPage("decide")}>
            Help us pick
          </button>
        </div>
        <div className="chips">
          {["Something new", "Favourite", "Dessert", "Café", "Under RM50", "Nearby"].map((x) => (
            <button className="chip" key={x} onClick={() => onPage("decide")}>
              {x}
            </button>
          ))}
        </div>
      </section>

      {/* ── Want to Try ── */}
      <section className="section">
        <div className="section-head">
          <h2>Want to Try</h2>
          <button className="text-link" onClick={() => onPage("wishlist")}>
            See all
          </button>
        </div>
        <div className="row-scroll">
          {wishlist
            .filter((w) => w.status !== "Visited")
            .map((w) => (
              <PlaceTile
                key={w.id}
                place={{ ...w.place, visits: [], favouriteBy: [] }}
                subtitle={w.reason}
                onClick={() => onPage("wishlist")}
              />
            ))}
        </div>
      </section>

      {/* ── Favourites ── */}
      <section className="section">
        <div className="section-head">
          <h2>Our favourites</h2>
        </div>
        <div className="row-scroll">
          {places
            .filter((p) => p.favouriteBy.length)
            .map((p) => (
              <PlaceTile
                key={p.id}
                place={p}
                subtitle={p.favouriteBy.length === 2 ? "Loved by both" : "A quiet favourite"}
                onClick={() => openPlace(p)}
              />
            ))}
        </div>
      </section>

      {/* ── Stat line ── */}
      <p className="statline">
        {places.length} places · {recent.length} food dates · {totalPhotos} photos · {person.name} &{" "}
        {people.find((p) => p.id !== person.id)?.name}
      </p>
    </>
  );
}

function EmptyHome({ onPage }: { onPage: (screen: string) => void }) {
  return (
    <section className="empty-state">
      <h1 className="page-title">Your journal is waiting</h1>
      <p className="muted">Save your first food memory together — every meal is worth remembering.</p>
      <button className="btn" onClick={() => onPage("places")}>
        Explore places
      </button>
    </section>
  );
}
