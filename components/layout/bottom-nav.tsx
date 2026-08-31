"use client";

import { Plus } from "lucide-react";

interface BottomNavProps {
  screen: string;
  nav: { key: string; label: string; icon: React.ElementType }[];
  onNavigate: (screen: string) => void;
  onAdd: () => void;
}

export function BottomNav({ screen, nav, onNavigate, onAdd }: BottomNavProps) {
  return (
    <nav className="bottom-nav" role="navigation" aria-label="Tab bar">
      {nav.slice(0, 2).map(({ key, label, icon: Icon }) => (
        <button
          key={key}
          className={`nav-btn ${screen === key ? "active" : ""}`}
          onClick={() => onNavigate(key)}
          aria-current={screen === key ? "page" : undefined}
        >
          <Icon size={20} />
          {label}
        </button>
      ))}
      <button className="add-nav" aria-label="Save a memory" onClick={onAdd}>
        <Plus size={23} />
      </button>
      {nav.slice(2).map(({ key, label, icon: Icon }) => (
        <button
          key={key}
          className={`nav-btn ${screen === key ? "active" : ""}`}
          onClick={() => onNavigate(key)}
          aria-current={screen === key ? "page" : undefined}
        >
          <Icon size={20} />
          {label}
        </button>
      ))}
    </nav>
  );
}
