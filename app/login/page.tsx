"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";
import Icon from "../Icon";
import Spinner from "../Spinner";
import Link from "next/link";

export default function Login() {
  const [tab, setTab] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState("");

  async function go(mode: "in" | "up" | "demo") {
    setError("");
    setLoading(mode);
    const { auth } = supabaseBrowser();
    const result = mode === "demo" ? await auth.signInAnonymously()
      : mode === "up" ? await auth.signUp({ email, password })
      : await auth.signInWithPassword({ email, password });
    if (result.error) {
      setLoading("");
      return setError(result.error.message);
    }
    sessionStorage.clear(); // don't show the last user's chat
    window.location.href = "/";
  }

  return (
    <main className="auth">
      <div className="stack">
       <Link href="/welcome" className="brand"><span className="mark"><Icon name="logo" /></span>Noted</Link>
        <h1>Turn messy notes into a plan</h1>
        <p className="muted">Paste your notes. Get action items, priorities and a plan for your day.</p>
        <div className="card preview">
          <div className="row between">
            <span>Share research summary with Sam</span><span className="pill high">High</span>
          </div>
          <div className="row between">
            <span>Check API latency metrics</span><span className="pill warn">⚠ Check this</span>
          </div>
        </div>
      </div>

      <section className="card">
        <div className="seg" style={{ justifySelf: "start" }}>
          <button aria-pressed={tab === "in"} onClick={() => setTab("in")}>Sign in</button>
          <button aria-pressed={tab === "up"} onClick={() => setTab("up")}>Create account</button>
        </div>
        <p className="muted">
          {tab === "up"
            ? "Use any email and a password of 6+ characters. There’s no confirmation email, so you can start straight away. Your notes are private to your account. Demo notes don’t carry over."
            : "Welcome back. New here? Choose Create account to keep your notes, or try the demo first."}
        </p>
        <form className="stack" onSubmit={(e) => { e.preventDefault(); go(tab); }}>
          <label className="field">Email
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="field">Password
            <input type="password" required minLength={6} value={password}
              onChange={(e) => setPassword(e.target.value)} />
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="btn" disabled={!!loading}>
            {tab === "in" ? "Sign in" : "Create account"}
            {(loading === "in" || loading === "up") && <Spinner />}
          </button>
        </form>
        <p className="or">or</p>
        <button className="btn outline" onClick={() => go("demo")} disabled={!!loading}>
          Try the demo{loading === "demo" && <Spinner />}
        </button>
        <p className="muted center">No sign-up. Demo notes are deleted after about an hour.</p>
      </section>
    </main>
  );
}