"use client";

import { useState, useCallback } from "react";
import type { Place, WishlistItem } from "@/lib/types";

interface DecideProps {
  places: Place[];
  wishlist: WishlistItem[];
  choice: Place | null;
  setChoice: (p: Place | null) => void;
  openPlace: (p: Place) => void;
}

export function Decide({ places, wishlist, choice, setChoice, openPlace }: DecideProps) {
  const [isShuffling, setIsShuffling] = useState(false);

  const eligible = [
    ...places.filter((p) => p.visits.length),
    ...wishlist.filter((w) => w.status !== "Visited").map((w) => ({ ...w.place, visits: [] as Place["visits"], favouriteBy: [] as string[] })),
  ];

  const pick = useCallback(() => {
    setIsShuffling(true);
    // Brief shuffle animation — rapid-fire 5 random picks, then settle
    let count = 0;
    const interval = setInterval(() => {
      setChoice(eligible[Math.floor(Math.random() * eligible.length)]);
      count++;
      if (count >= 5) {
        clearInterval(interval);
        setIsShuffling(false);
      }
    }, 100);
  }, [eligible, setChoice]);

  return (
    <section>
      <div className="eyebrow">When neither of you can decide.</div>
      <h1 className="page-title">Where next?</h1>

      <div className="chips">
        {["Something new", "Our favourites", "Want to Try", "Dessert", "Café", "Under RM50"].map((x) => (
          <button className="chip" key={x}>
            {x}
          </button>
        ))}
      </div>

      <div className="choice" aria-live="polite">
        {choice ? (
          <>
            <div className="eyebrow">Tonight's pick</div>
            <h2 className={`choice-name ${isShuffling ? "choice-name--shuffling" : ""}`}>{choice.name}</h2>
            <p>
              {choice.area} · {choice.cuisine}
            </p>
            <div className="actions">
              <button className="btn" onClick={() => openPlace(choice)}>
                View place
              </button>
              <button className="btn secondary" onClick={pick} disabled={isShuffling}>
                {isShuffling ? "Picking…" : "Pick again"}
              </button>
            </div>
          </>
        ) : (
          <button className="btn btn--pick" onClick={pick}>
            Pick for us
          </button>
        )}
      </div>
    </section>
  );
}
