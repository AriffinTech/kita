"use client";

import { CalendarDays, Map, Sparkles } from "lucide-react";

interface NavRailProps {
  screen: string;
  nav: { key: string; label: string; icon: React.ElementType }[];
  onNavigate: (screen: string) => void;
}

export function NavRail({ screen, nav, onNavigate }: NavRailProps) {
  return (
    <aside className="rail" role="navigation" aria-label="Main navigation">
      <div>
        <button className="wordmark" onClick={() => onNavigate("home")}>
          Kita.
        </button>
        {nav.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            className={`nav-btn ${screen === key ? "active" : ""}`}
            onClick={() => onNavigate(key)}
            aria-current={screen === key ? "page" : undefined}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}
      </div>
      <div>
        <button
          className={`nav-btn ${screen === "memories" ? "active" : ""}`}
          onClick={() => onNavigate("memories")}
          aria-current={screen === "memories" ? "page" : undefined}
        >
          <CalendarDays size={18} />
          Memories
        </button>
        <button
          className={`nav-btn ${screen === "map" ? "active" : ""}`}
          onClick={() => onNavigate("map")}
          aria-current={screen === "map" ? "page" : undefined}
        >
          <Map size={18} />
          Map
        </button>
        <button
          className={`nav-btn ${screen === "decide" ? "active" : ""}`}
          onClick={() => onNavigate("decide")}
          aria-current={screen === "decide" ? "page" : undefined}
        >
          <Sparkles size={18} />
          Where next?
        </button>
      </div>
    </aside>
  );
}
