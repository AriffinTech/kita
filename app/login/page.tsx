"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function Login() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      setSent(true);
      setLoading(false);
    }
  };

  return (
    <main className="app" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div className="sheet" style={{ transform: "none", animation: "none", maxWidth: 400, width: "100%", boxShadow: "var(--shadow-lg)" }}>
        <h1 className="page-title">Kita.</h1>
        <p className="muted" style={{ marginBottom: "var(--space-xl)" }}>Your shared food journal.</p>

        {sent ? (
          <div className="empty-state" style={{ padding: "var(--space-lg) 0" }}>
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 400, fontSize: "1.5rem" }}>Check your email</h2>
            <p className="muted">We sent a magic link to {email}. Click it to sign in.</p>
          </div>
        ) : (
          <form onSubmit={handleLogin} style={{ display: "grid", gap: "var(--space-md)" }}>
            <div className="field" style={{ margin: 0 }}>
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>
            {error && <p className="priority priority--high">{error}</p>}
            <button className="btn" type="submit" disabled={loading}>
              {loading ? "Sending..." : "Send magic link"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
