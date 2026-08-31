"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { format } from "date-fns";
import type { Dish, JournalState, Visit } from "@/lib/types";
import { saveNewVisit } from "@/lib/mutations";
import { uploadPhoto } from "@/lib/upload";

interface ComposerProps {
  state: JournalState;
  close: () => void;
  save: (newState: JournalState) => void;
}

export function Composer({ state, close, save }: ComposerProps) {
  const [step, setStep] = useState(1);
  const [placeId, setPlaceId] = useState(state.places[0]?.id ?? "");
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [dish, setDish] = useState("");
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const backdropRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  const next = () => setStep((s) => Math.min(4, s + 1));
  const prev = () => setStep((s) => Math.max(1, s - 1));

  const commit = async () => {
    if (!state.spaceId) return;
    setLoading(true);

    let photoPath: string | null = null;
    if (file) {
      const res = await uploadPhoto(file, state.spaceId, state.activeUserId);
      if ('path' in res) {
        photoPath = res.path;
      }
    }

    const { data, error } = await saveNewVisit(state.spaceId, state.activeUserId, {
      placeId, date, title, note, dishes, photoPath
    });

    setLoading(false);

    if (data) {
      const p = state.places.find((x) => x.id === placeId)!;
      // Ideally we would trigger a full refresh, but optimistic is fine for now
      // Or we can just use `window.location.reload()` for simplicity of the demo
      window.location.reload();
    }
  };

  // Focus trap
  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;

    const focusable = sheet.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    first?.focus();

    const handleTab = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        return;
      }
      if (e.key !== "Tab") return;
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };

    sheet.addEventListener("keydown", handleTab);
    return () => sheet.removeEventListener("keydown", handleTab);
  }, [step, close]);

  // Close on backdrop click
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === backdropRef.current) close();
  };

  return (
    <div
      className="sheet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Save a memory"
      ref={backdropRef}
      onClick={handleBackdropClick}
    >
      <div className="sheet" ref={sheetRef}>
        <div className="sheet-header">
          <button className="text-link" onClick={close} aria-label="Close">
            <X size={18} />
            Close
          </button>
          {step > 1 && (
            <button className="text-link" onClick={prev}>
              ← Back
            </button>
          )}
        </div>

        <div className="stepper" aria-label={`Step ${step} of 4`}>
          {[1, 2, 3, 4].map((n) => (
            <span className={n <= step ? "active" : ""} key={n} />
          ))}
        </div>

        <div className="sheet-body">
          {step === 1 && (
            <>
              <h2>Find the place</h2>
              <div className="field">
                <label htmlFor="composer-place">Where did you go?</label>
                <select id="composer-place" value={placeId} onChange={(e) => setPlaceId(e.target.value)}>
                  {state.places.map((p) => (
                    <option value={p.id} key={p.id}>
                      {p.name} · {p.area}
                    </option>
                  ))}
                </select>
              </div>
              <button className="btn" onClick={next}>
                Continue
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <h2>The visit</h2>
              <div className="field">
                <label htmlFor="composer-date">Date</label>
                <input id="composer-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="composer-title">Memory title</label>
                <input
                  id="composer-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Sunday lunch"
                />
              </div>
              <div className="field">
                <label htmlFor="composer-note">What happened?</label>
                <textarea
                  id="composer-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="A small note to remember it by."
                />
              </div>
              <button className="btn" onClick={next}>
                Continue
              </button>
            </>
          )}

          {step === 3 && (
            <>
              <h2>Photos & food</h2>
              <div className="field">
                <label>Add a photo</label>
                <input type="file" accept="image/*" onChange={e => setFile(e.target.files?.[0] || null)} />
              </div>
              <div className="field">
                <label htmlFor="composer-dish">What did you order?</label>
                <input
                  id="composer-dish"
                  value={dish}
                  onChange={(e) => setDish(e.target.value)}
                  placeholder="Add a dish"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && dish) {
                      setDishes([...dishes, { id: crypto.randomUUID(), name: dish, type: "food" }]);
                      setDish("");
                    }
                  }}
                />
              </div>
              {dishes.map((d) => (
                <div className="info-row" key={d.id}>
                  <span>{d.name}</span>
                  <button className="text-link" onClick={() => setDishes(dishes.filter((x) => x.id !== d.id))}>
                    Remove
                  </button>
                </div>
              ))}
              <button className="btn" onClick={next}>
                Continue
              </button>
            </>
          )}

          {step === 4 && (
            <>
              <h2>Save memory</h2>
              <p className="muted">
                You can add your rating now or leave it for later. Your partner will be invited to add theirs from
                this visit.
              </p>
              <button className="btn" onClick={commit} disabled={loading}>
                {loading ? "Saving..." : "Save memory"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
