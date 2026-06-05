"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (res.ok && data?.ok) {
        router.push("/admin/calendar");
        return;
      }
      setError(data?.error || (res.ok ? "Could not sign in." : "Invalid password or server error."));
    } catch {
      setError("Network error. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-inner">
        <div className="admin-header-row">
          <p className="admin-brand">
            <Link href="/">Kaizen Kulture</Link>
          </p>
          <Link className="admin-btn admin-btn-ghost" href="/">
            Main page
          </Link>
        </div>
        <div className="admin-card">
          <h1>Admin</h1>
          <p className="admin-lead">Enter the admin password to open the booking calendar.</p>
          <form noValidate onSubmit={handleSubmit}>
            <div className="admin-field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <p className="admin-error" hidden={!error}>
              {error}
            </p>
            <div className="admin-actions">
              <button type="submit" className="admin-btn" disabled={submitting}>
                Continue
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
