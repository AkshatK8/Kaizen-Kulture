"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { Booking } from "@/lib/types";

function pad2(n: number): string {
  return n < 10 ? "0" + n : String(n);
}

function toDateKey(d: Date): string {
  return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
}

function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

interface Cell {
  d: Date;
  inMonth: boolean;
}

export default function AdminCalendarPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [view, setView] = useState<Date>(() => startOfMonth(new Date()));
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoadError("");
      try {
        const res = await fetch("/api/admin-bookings", { credentials: "same-origin" });
        if (res.status === 401) {
          router.push("/admin");
          return;
        }
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setLoadError(data?.error || "Could not load bookings.");
          return;
        }
        setBookings(Array.isArray(data.bookings) ? data.bookings : []);
      } catch {
        if (!cancelled) setLoadError("Network error.");
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [router]);

  const byDate = useMemo(() => {
    const map: Record<string, Booking[]> = {};
    for (const b of bookings) {
      const k = b.date;
      if (!k || typeof k !== "string") continue;
      if (!map[k]) map[k] = [];
      map[k].push(b);
    }
    return map;
  }, [bookings]);

  const cells = useMemo<Cell[]>(() => {
    const y = view.getFullYear();
    const m = view.getMonth();
    const first = new Date(y, m, 1);
    const startPad = first.getDay();
    const lastDay = new Date(y, m + 1, 0).getDate();

    const out: Cell[] = [];
    for (let i = 0; i < startPad; i++) {
      out.push({ d: new Date(y, m, -startPad + i + 1), inMonth: false });
    }
    for (let i = 1; i <= lastDay; i++) {
      out.push({ d: new Date(y, m, i), inMonth: true });
    }
    let tail = 0;
    while (out.length % 7 !== 0) {
      tail += 1;
      out.push({ d: new Date(y, m + 1, tail), inMonth: false });
    }
    return out;
  }, [view]);

  const weeks = useMemo<Cell[][]>(() => {
    const rows: Cell[][] = [];
    for (let i = 0; i < cells.length; i += 7) {
      rows.push(cells.slice(i, i + 7));
    }
    return rows;
  }, [cells]);

  const todayKey = toDateKey(new Date());
  const monthLabel = view.toLocaleString(undefined, { month: "long", year: "numeric" });

  const selectedList = selectedKey ? byDate[selectedKey] ?? [] : [];

  function changeMonth(delta: number) {
    setView(new Date(view.getFullYear(), view.getMonth() + delta, 1));
  }

  return (
    <div className="admin-page">
      <div className="admin-inner">
        <div className="admin-header-row">
          <p className="admin-brand">
            <Link href="/">Kaizen Kulture</Link> · Admin
          </p>
          <Link className="admin-btn admin-btn-ghost" href="/">
            Main page
          </Link>
        </div>
        <div className="admin-card">
          <div className="cal-toolbar">
            <h1 id="cal-title">Bookings — {monthLabel}</h1>
            <div className="cal-nav">
              <button
                type="button"
                className="admin-btn admin-btn-ghost"
                aria-label="Previous month"
                onClick={() => changeMonth(-1)}
              >
                ←
              </button>
              <button
                type="button"
                className="admin-btn admin-btn-ghost"
                aria-label="Next month"
                onClick={() => changeMonth(1)}
              >
                →
              </button>
            </div>
          </div>
          <p className="admin-error" hidden={!loadError}>
            {loadError}
          </p>
          <div className="cal-grid-wrap">
            <table className="cal-grid" aria-labelledby="cal-title">
              <thead>
                <tr>
                  <th scope="col">Sun</th>
                  <th scope="col">Mon</th>
                  <th scope="col">Tue</th>
                  <th scope="col">Wed</th>
                  <th scope="col">Thu</th>
                  <th scope="col">Fri</th>
                  <th scope="col">Sat</th>
                </tr>
              </thead>
              <tbody>
                {weeks.map((week, wi) => (
                  <tr key={wi}>
                    {week.map((cell, ci) => {
                      const key = toDateKey(cell.d);
                      const count = byDate[key]?.length ?? 0;
                      const classes = [
                        !cell.inMonth ? "is-out" : "",
                        cell.inMonth && key === todayKey ? "is-today" : "",
                        selectedKey && key === selectedKey ? "is-selected" : "",
                      ]
                        .filter(Boolean)
                        .join(" ");
                      return (
                        <td key={ci} className={classes || undefined}>
                          <button
                            type="button"
                            className="cal-cell"
                            aria-label={key + (count ? `, ${count} booking(s)` : "")}
                            onClick={() => setSelectedKey(key)}
                          >
                            <span className="cal-day-num">{cell.d.getDate()}</span>
                            {count > 0 && <span className="cal-day-badge">{count} booked</span>}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="cal-detail">
            <h2 id="cal-detail-title">
              {selectedKey
                ? new Date(selectedKey + "T12:00:00").toLocaleDateString(undefined, {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })
                : "Select a day"}
            </h2>
            <div id="cal-detail-body">
              {!selectedKey ? (
                <p className="cal-empty">Click a date on the calendar.</p>
              ) : selectedList.length === 0 ? (
                <p className="cal-empty">No bookings on this day.</p>
              ) : (
                selectedList.map((b) => (
                  <article className="cal-booking" key={b.id}>
                    {b.kind === "business" && (
                      <p className="cal-meta">
                        <strong>Business request</strong>
                      </p>
                    )}
                    {b.businessName && <strong>{b.businessName}</strong>}
                    <p className="cal-meta">Contact: {b.name || "—"}</p>
                    <p className="cal-meta">{b.service || ""}</p>
                    {b.phone && <p className="cal-meta">Phone: {b.phone}</p>}
                    {b.email && <p className="cal-meta">Email: {b.email}</p>}
                    {b.budget && <p className="cal-meta">Budget: {b.budget}</p>}
                    {b.preferredTiming && <p className="cal-meta">Timing: {b.preferredTiming}</p>}
                    {b.location && <p className="cal-meta">Location: {b.location}</p>}
                    {b.vehicleNotes && <p className="cal-meta">Vehicle / notes: {b.vehicleNotes}</p>}
                    {b.projectDetails && <p className="cal-meta">Project: {b.projectDetails}</p>}
                    {b.extraNotes && <p className="cal-meta">More: {b.extraNotes}</p>}
                  </article>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
