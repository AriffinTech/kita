"use client";

import { useEffect, useMemo, useState } from "react";
import { Home, Search, Heart, UserRound } from "lucide-react";
import type { JournalState, Place, Review, WishlistItem } from "@/lib/types";
import { toggleFavouritePlace, addVisitReview } from "@/lib/mutations";

import { NavRail } from "@/components/layout/nav-rail";
import { BottomNav } from "@/components/layout/bottom-nav";
import { Composer } from "@/components/composer";

import { HomePage } from "@/components/screens/home";
import { Places } from "@/components/screens/places";
import { PlaceDetail } from "@/components/screens/place-detail";
import { VisitDetail } from "@/components/screens/visit-detail";
import { Wishlist } from "@/components/screens/wishlist";
import { Memories } from "@/components/screens/memories";
import { MapPage } from "@/components/screens/map-page";
import { Decide } from "@/components/screens/decide";
import { Us } from "@/components/screens/us";
import { Activity } from "@/components/screens/activity";

/* ─── Constants ─── */
const nav = [
  { key: "home", label: "Home", icon: Home },
  { key: "places", label: "Places", icon: Search },
  { key: "wishlist", label: "Want to Try", icon: Heart },
  { key: "us", label: "Us", icon: UserRound },
];

type Screen = "home" | "places" | "wishlist" | "us" | "memories" | "map" | "decide" | "activity" | "detail" | "visit";

/* ─── App Shell ─── */
export function JournalApp({ initialState }: { initialState: JournalState }) {
  const [state, setState] = useState<JournalState>(initialState);
  const [screen, setScreen] = useState<Screen>("home");
  const [selectedPlaceId, setSelectedPlaceId] = useState(initialState.places[0]?.id || "");
  const [selectedVisitId, setSelectedVisitId] = useState(initialState.places[0]?.visits[0]?.id || "");
  const [composer, setComposer] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [choice, setChoice] = useState<Place | null>(null);

  /* ─── Derived ─── */
  const person = state.people.find((p) => p.id === state.activeUserId) || state.people[0];
  const place = state.places.find((p) => p.id === selectedPlaceId) ?? state.places[0];
  const visit = state.places.flatMap((p) => p.visits).find((v) => v.id === selectedVisitId) ?? (place ? place.visits[0] : null);
  const recent = useMemo(
    () =>
      state.places
        .flatMap((p) => p.visits.map((v) => ({ p, v })))
        .sort((a, b) => b.v.date.localeCompare(a.v.date)),
    [state]
  );
  const totalPhotos = state.places.flatMap((p) => p.visits).reduce((n, v) => n + v.photos.length, 0);

  /* ─── Actions ─── */
  const go = (next: string) => {
    setScreen(next as Screen);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openPlace = (p: Place) => {
    setSelectedPlaceId(p.id);
    go("detail");
  };

  const openVisit = (v: (typeof recent)[number]["v"]) => {
    setSelectedVisitId(v.id);
    setSelectedPlaceId(v.placeId);
    go("visit");
  };

  const toggleFavourite = async (id: string) => {
    const p = state.places.find(x => x.id === id);
    if (!p) return;
    const isFav = p.favouriteBy.includes(state.activeUserId);
    
    // Optimistic UI update
    setState((s) => ({
      ...s,
      places: s.places.map((pl) =>
        pl.id !== id
          ? pl
          : {
              ...pl,
              favouriteBy: isFav
                ? pl.favouriteBy.filter((x) => x !== s.activeUserId)
                : [...pl.favouriteBy, s.activeUserId],
            }
      ),
    }));

    // Server update
    await toggleFavouritePlace(id, state.activeUserId, isFav);
  };

  const addReview = async (input: Omit<Review, "userId">) => {
    if (!state.spaceId || !visit) return;

    // Server update
    await addVisitReview(visit.id, state.activeUserId, state.spaceId, input);

    // Optimistic UI update
    setState((s) => ({
      ...s,
      places: s.places.map((p) =>
        p.id !== place.id
          ? p
          : {
              ...p,
              visits: p.visits.map((v) =>
                v.id !== visit.id
                  ? v
                  : {
                      ...v,
                      reviews: [...v.reviews.filter((r) => r.userId !== s.activeUserId), { ...input, userId: s.activeUserId }],
                    }
              ),
            }
      ),
    }));
  };

  const markVisited = (item: WishlistItem) => {
    setState((s) => ({
      ...s,
      wishlist: s.wishlist.map((w) => (w.id === item.id ? { ...w, status: "Visited" as const } : w)),
      places: s.places.some((p) => p.id === item.place.id)
        ? s.places
        : [...s.places, { ...item.place, favouriteBy: [], visits: [] }],
    }));
    setSelectedPlaceId(item.place.id);
    setComposer(true);
  };

  /* ─── Screen Router ─── */
  const renderScreen = () => {
    switch (screen) {
      case "places":
        return (
          <Places
            state={state}
            filter={filter}
            setFilter={setFilter}
            search={search}
            setSearch={setSearch}
            openPlace={openPlace}
          />
        );
      case "detail":
        return (
          <PlaceDetail
            place={place}
            people={state.people}
            activeUser={person.id}
            toggleFavourite={toggleFavourite}
            openVisit={openVisit}
            onAdd={() => setComposer(true)}
          />
        );
      case "visit":
        return (
          screen === "visit" && visit && (
            <VisitDetail
              place={place}
              visit={visit}
              people={state.people}
              activeUser={person.id}
              onReview={addReview}
            />
          )
        );
      case "wishlist":
        return <Wishlist state={state} markVisited={markVisited} />;
      case "memories":
        return <Memories recent={recent} openVisit={openVisit} />;
      case "map":
        return <MapPage places={state.places} openPlace={openPlace} />;
      case "decide":
        return (
          <Decide
            places={state.places}
            wishlist={state.wishlist}
            choice={choice}
            setChoice={setChoice}
            openPlace={openPlace}
          />
        );
      case "activity":
        return <Activity recent={recent} people={state.people} />;
      case "us":
        return <Us state={state} onPage={go} />;
      default:
        return (
          <HomePage
            person={person}
            people={state.people}
            recent={recent}
            wishlist={state.wishlist}
            places={state.places}
            totalPhotos={totalPhotos}
            openPlace={openPlace}
            openVisit={openVisit}
            onPage={go}
          />
        );
    }
  };

  return (
    <main className="app">
      <NavRail screen={screen} nav={nav} onNavigate={go} />

      <header className="top">
        <div>
          <button className="wordmark" onClick={() => go("home")}>
            Kita.
          </button>
          <div className="eyebrow">Our food journal</div>
        </div>
        <div className="people">
          {state.people.map((p) => (
            <div className={`avatar ${p.tone}`} title={p.name} key={p.id}>
              {p.initials}
            </div>
          ))}
        </div>
      </header>

      <div className="screen-content">{renderScreen()}</div>

      <BottomNav screen={screen} nav={nav} onNavigate={go} onAdd={() => setComposer(true)} />

      {composer && (
        <Composer
          state={state}
          close={() => setComposer(false)}
          save={(newState) => {
            setState(newState);
            setComposer(false);
            go("home");
          }}
        />
      )}
    </main>
  );
}
