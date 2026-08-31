"use client";

import Image from "next/image";
import type { JournalState, WishlistItem } from "@/lib/types";

interface WishlistProps {
  state: JournalState;
  markVisited: (item: WishlistItem) => void;
}

export function Wishlist({ state, markVisited }: WishlistProps) {
  const pending = state.wishlist.filter((w) => w.status !== "Visited");
  const visited = state.wishlist.filter((w) => w.status === "Visited");

  return (
    <section>
      <div className="eyebrow">Places we keep sending each other.</div>
      <h1 className="page-title">Want to Try</h1>

      {state.wishlist.length === 0 && (
        <div className="empty-state">
          <p className="muted">
            Save a place from Instagram, a friend's recommendation, or a random walk — it'll wait here until you're
            both hungry.
          </p>
        </div>
      )}

      {pending.map((w) => (
        <article className="wish" key={w.id}>
          <div className="wish-img-wrap">
            <Image
              src={w.place.image}
              alt={w.place.name}
              width={96}
              height={112}
              className="wish-img"
            />
          </div>
          <div>
            <div className="tile-line">
              <strong>{w.place.name}</strong>
              <span className={`priority priority--${w.priority.toLowerCase()}`}>{w.priority}</span>
            </div>
            <div className="meta">
              {w.place.area} · {w.place.cuisine}
            </div>
            <p className="wish-reason">{`"${w.reason}"`}</p>
            <div className="actions">
              <button className="btn secondary" onClick={() => markVisited(w)}>
                Visited
              </button>
              <button className="text-link">Plan</button>
            </div>
          </div>
        </article>
      ))}

      {visited.length > 0 && (
        <>
          <h2 className="section-divider">Already visited</h2>
          {visited.map((w) => (
            <article className="wish wish--visited" key={w.id}>
              <div className="wish-img-wrap">
                <Image
                  src={w.place.image}
                  alt={w.place.name}
                  width={96}
                  height={112}
                  className="wish-img"
                />
              </div>
              <div>
                <div className="tile-line">
                  <strong>{w.place.name}</strong>
                  <span className="meta">First visit saved</span>
                </div>
                <div className="meta">
                  {w.place.area} · {w.place.cuisine}
                </div>
              </div>
            </article>
          ))}
        </>
      )}
    </section>
  );
}
