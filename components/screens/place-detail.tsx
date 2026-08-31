"use client";

import { Heart } from "lucide-react";
import { format, parseISO } from "date-fns";
import Image from "next/image";
import type { Person, Place } from "@/lib/types";
import { placeScore, reviewScore, visitScore } from "@/lib/types";

interface PlaceDetailProps {
  place: Place;
  people: Person[];
  activeUser: string;
  toggleFavourite: (id: string) => void;
  openVisit: (v: Place["visits"][number]) => void;
  onAdd: () => void;
}

export function PlaceDetail({ place, people, activeUser, toggleFavourite, openVisit, onAdd }: PlaceDetailProps) {
  const score = placeScore(place);
  const latest = place.visits.sort((a, b) => b.date.localeCompare(a.date))[0];
  const isFavourite = place.favouriteBy.includes(activeUser);

  return (
    <section className="detail">
      <button className="text-link back-link" onClick={() => history.back()}>
        ← Our Places
      </button>

      <div className="detail-hero-wrap">
        <Image
          src={place.image}
          alt={place.name}
          fill
          sizes="(max-width: 760px) 100vw, 980px"
          priority
          className="detail-hero"
        />
      </div>

      <div className="detail-layout">
        <div>
          <div className="eyebrow">
            {place.area} · {place.category} · {"RM".repeat(place.price)}
          </div>
          <h1 className="page-title">{place.name}</h1>
          <p className="muted">{score ? `${score} shared rating` : "Waiting for the first rating"}</p>

          <div className="actions">
            <a
              className="btn secondary"
              href={place.mapsUrl || `https://maps.google.com/?q=${encodeURIComponent(place.name)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Directions
            </a>
            <button
              className={`btn secondary ${isFavourite ? "btn--fav-active" : ""}`}
              onClick={() => toggleFavourite(place.id)}
              aria-label={isFavourite ? "Remove from favourites" : "Add to favourites"}
              aria-pressed={isFavourite}
            >
              <Heart size={16} fill={isFavourite ? "currentColor" : "none"} className="fav-icon" />
              Favourite
            </button>
            <button className="btn" onClick={onAdd}>
              Add another visit
            </button>
          </div>

          <h2>Our ratings</h2>
          {people.map((p) => {
            const reviews = place.visits.flatMap((v) => v.reviews).filter((r) => r.userId === p.id);
            const personScore = reviews.length
              ? Number((reviews.reduce((n, r) => n + reviewScore(r), 0) / reviews.length).toFixed(1))
              : null;
            return (
              <div className="info-row" key={p.id}>
                <span>{p.name}</span>
                <strong>{personScore ? `${personScore} ★` : "No rating yet"}</strong>
              </div>
            );
          })}
        </div>

        <div>
          <h2>Latest visit</h2>
          {latest ? (
            <button className="place-tile" onClick={() => openVisit(latest)}>
              <div className="gallery">
                {latest.photos.slice(0, 2).map((src) => (
                  <Image
                    src={src}
                    alt="Food memory"
                    key={src}
                    width={400}
                    height={300}
                    className="gallery-img"
                  />
                ))}
              </div>
              <div className="tile-line">
                <strong>{format(parseISO(latest.date), "d MMMM yyyy")}</strong>
                <span>{visitScore(latest)} ★</span>
              </div>
              <p className="meta">{latest.note}</p>
            </button>
          ) : (
            <div className="empty">No visits here yet. Add the first one.</div>
          )}
        </div>
      </div>

      <section className="section">
        <h2>Previous visits</h2>
        {place.visits.length === 0 && <div className="empty">Your first visit awaits.</div>}
        {place.visits.map((v) => (
          <button className="info-row info-row--clickable" key={v.id} onClick={() => openVisit(v)}>
            <span>{format(parseISO(v.date), "d MMM yyyy")}</span>
            <span>{v.title || "A food date"} →</span>
          </button>
        ))}
      </section>
    </section>
  );
}
