import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { getToken, setToken, signin } from "@/lib/api";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Log in — Go Business" },
      { name: "description", content: "Log in to your Go Business referral dashboard." },
    ],
  }),
  beforeLoad: () => {
    if (typeof document !== "undefined" && getToken()) {
      throw redirect({ to: "/" });
    }
  },
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await signin(email, password);
      const token = res?.data?.token;
      if (!token) throw new Error("Invalid response from server");
      setToken(token);
      navigate({ to: "/" });
    } catch (err: any) {
      setError(err?.message ?? "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="gb-auth">
      <form className="gb-auth-card" onSubmit={handleSubmit} noValidate>
        <div className="gb-auth-head">
          <div className="gb-logo-mark gb-logo-mark-lg" aria-hidden="true">Go Business</div>
          <h1>Welcome back</h1>
          <p>Log in to your Go Business referral dashboard.</p>
        </div>

        {error && (
          <div role="alert" className="gb-alert">
            {error}
          </div>
        )}

        <div className="gb-field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </div>

        <div className="gb-field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </div>

        <button type="submit" disabled={loading} className="gb-btn gb-btn-primary gb-btn-block">
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}
