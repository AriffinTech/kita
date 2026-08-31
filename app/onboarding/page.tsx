"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function Onboarding() {
  const [name, setName] = useState("");
  const [initials, setInitials] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Create profile
    await supabase.from("profiles").upsert({
      id: user.id,
      display_name: name,
    });

    // Create a new space
    const { data: space } = await supabase.from("spaces").insert({
      name: "Kita",
      created_by: user.id,
    }).select().single();

    if (space) {
      // Add as owner
      await supabase.from("space_members").insert({
        space_id: space.id,
        user_id: user.id,
        role: "owner",
      });
    }

    router.push("/");
  };

  return (
    <main className="app" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div className="sheet" style={{ transform: "none", animation: "none", maxWidth: 400, width: "100%", boxShadow: "var(--shadow-lg)" }}>
        <h1 className="page-title">Welcome</h1>
        <p className="muted" style={{ marginBottom: "var(--space-xl)" }}>Let's set up your profile to get started.</p>

        <form onSubmit={handleSave} style={{ display: "grid", gap: "var(--space-md)" }}>
          <div className="field" style={{ margin: 0 }}>
            <label htmlFor="name">Your Name</label>
            <input
              id="name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (e.target.value.length > 0 && initials.length === 0) {
                  setInitials(e.target.value.charAt(0).toUpperCase());
                }
              }}
              placeholder="Ariff"
              required
            />
          </div>
          <div className="field" style={{ margin: 0 }}>
            <label htmlFor="initials">Initials (for Avatar)</label>
            <input
              id="initials"
              value={initials}
              onChange={(e) => setInitials(e.target.value.toUpperCase().slice(0, 2))}
              placeholder="A"
              required
              maxLength={2}
            />
          </div>
          
          <button className="btn" type="submit" disabled={loading}>
            {loading ? "Saving..." : "Start Journaling"}
          </button>
        </form>
      </div>
    </main>
  );
}
