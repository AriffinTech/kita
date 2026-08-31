"use client";

import { useState } from "react";
import { format, parseISO } from "date-fns";
import Image from "next/image";
import type { Person, Place, Review } from "@/lib/types";
import { reviewScore, visitScore } from "@/lib/types";

interface VisitDetailProps {
  place: Place;
  visit: Place["visits"][number];
  people: Person[];
  activeUser: string;
  onReview: (review: Omit<Review, "userId">) => void;
}

export function VisitDetail({ place, visit, people, activeUser, onReview }: VisitDetailProps) {
  const own = visit.reviews.find((r) => r.userId === activeUser);

  return (
    <section className="detail">
      <button className="text-link back-link" onClick={() => history.back()}>
        ← {place.name}
      </button>

      <div className="eyebrow">{format(parseISO(visit.date), "EEEE, d MMMM yyyy")}</div>
      <h1 className="page-title">{visit.title || place.name}</h1>
      <p className="muted">
        {place.name} · {place.area}
      </p>

      <div className="gallery">
        {visit.photos.map((src) => (
          <Image
            src={src}
            alt="Food from this visit"
            key={src}
            width={500}
            height={380}
            className="gallery-img"
          />
        ))}
      </div>

      <p className="visit-quote">{`"${visit.note || "A memory worth keeping."}"`}</p>

      <section className="section">
        <h2>What we ordered</h2>
        {visit.dishes.length === 0 && <div className="empty">No dishes recorded yet.</div>}
        {visit.dishes.map((d) => (
          <div className="info-row" key={d.id}>
            <span>
              {d.favourite ? "★ " : ""}
              {d.name}
            </span>
            <span>{d.price ? `RM${d.price}` : ""}</span>
          </div>
        ))}
      </section>

      <section className="section">
        <h2>How was it?</h2>
        {visit.reviews.map((r) => {
          const p = people.find((x) => x.id === r.userId);
          return (
            <div className="review" key={r.userId}>
              <div className="tile-line">
                <strong>{p?.name}</strong>
                <span>{reviewScore(r)} ★</span>
              </div>
              <p className="meta">{r.note || "Would come back."}</p>
            </div>
          );
        })}
        {!own ? (
          <ReviewForm onSave={onReview} />
        ) : visit.reviews.length < 2 ? (
          <div className="empty">Waiting for their rating.</div>
        ) : null}
      </section>
    </section>
  );
}

function ReviewForm({ onSave }: { onSave: (review: Omit<Review, "userId">) => void }) {
  const [rating, setRating] = useState(4);
  const [hoveredStar, setHoveredStar] = useState<number | null>(null);
  const [note, setNote] = useState("");

  const displayRating = hoveredStar ?? rating;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      setRating((r) => Math.min(5, r + 1));
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      setRating((r) => Math.max(1, r - 1));
    }
  };

  return (
    <div className="review review--form">
      <strong>Add your rating</strong>
      <div
        className="rate"
        role="radiogroup"
        aria-label="Rating"
        onKeyDown={handleKeyDown}
        tabIndex={0}
      >
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            className={`star ${displayRating >= n ? "on" : ""}`}
            key={n}
            aria-label={`${n} star${n === 1 ? "" : "s"}`}
            role="radio"
            aria-checked={rating === n}
            onClick={() => setRating(n)}
            onMouseEnter={() => setHoveredStar(n)}
            onMouseLeave={() => setHoveredStar(null)}
            tabIndex={-1}
          >
            ★
          </button>
        ))}
      </div>
      <textarea
        className="search"
        style={{ height: 80 }}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="A few words, if you'd like."
        aria-label="Review note"
      />
      <button
        className="btn"
        onClick={() =>
          onSave({
            food: rating,
            ambience: rating,
            service: rating,
            value: rating,
            overall: rating,
            note,
            wouldReturn: true,
          })
        }
      >
        Save your rating
      </button>
    </div>
  );
}
