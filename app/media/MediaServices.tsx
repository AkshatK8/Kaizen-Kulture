"use client";

import { useEffect, useState } from "react";

interface Package {
  title: string;
  category: string;
  subtitle: string;
  price: string;
  startPrice: string;
  turnaround: string;
  service: string;
  image: string;
  imageAlt: string;
  desc: string;
  deliverables: string[];
}

const PACKAGES: Package[] = [
  {
    title: "Photo Session",
    category: "Photo",
    subtitle: "Static Photo Session",
    price: "$50",
    startPrice: "Starting at $50",
    turnaround: "1-2 days",
    service: "Photo Session",
    image: "/assets/rwb-s1k.png",
    imageAlt: "Automotive photo session sample still",
    desc: "A dedicated static shoot focused on clean lines, accurate color, and a consistent look across every frame. Ideal for launches, listings, and brand posts where stills carry the story.",
    deliverables: [
      "10-15 edited images delivered digitally",
      "Composition and lighting tailored to the vehicle and location",
      "Color-matched editing across the full gallery",
      "Web-optimized exports plus full-resolution files for print",
    ],
  },
  {
    title: "Motion Photo Package",
    category: "Photo + Motion",
    subtitle: "Static + Rolling Photos",
    price: "$75",
    startPrice: "Starting at $75",
    turnaround: "1-2 days",
    service: "Motion Photo Package",
    image: "/assets/livery-nsx.png",
    imageAlt: "Automotive static and rolling photo sample",
    desc: "Combines parked hero frames with rolling motion stills in one cohesive set. One grade, one delivery, built to show detail up close and energy on the move.",
    deliverables: [
      "10-15 edited images total across static and rolling shots",
      "Consistent color and contrast between motion and parked frames",
      "Rolling sequences planned for safe roads and clear backgrounds",
      "Digital delivery with web-ready and full-resolution files",
    ],
  },
  {
    title: "Mini Roller Package",
    category: "Video",
    subtitle: "Short Roller Edit",
    price: "$100",
    startPrice: "Starting at $100",
    turnaround: "5-7 days",
    service: "Mini Roller Package",
    image: "/assets/black-mclaren.png",
    imageAlt: "Automotive roller edit sample frame",
    desc: "A short roller film built around a pre-planned, safe route. Pacing, cuts, and sound are tuned for a punchy clip that fits feeds and promos.",
    deliverables: [
      "10-second edited roller delivered digitally",
      "Pre-shoot route planning and shot list",
      "Level audio with clear engine presence",
      "Color grade matched to Kaizen Media\u2019s automotive look",
    ],
  },
  {
    title: "Roller + Photo Package",
    category: "Photo + Video",
    subtitle: "Cinematic Roller + Photos",
    price: "$150",
    startPrice: "Starting at $150",
    turnaround: "5-10 days",
    service: "Roller + Photo Package",
    image: "/assets/blue-porsche.png",
    imageAlt: "Roller and photo package sample still",
    desc: "A matched video and photo bundle for campaigns that need motion and stills in the same visual language. The roller is cut to your track; photos are graded to align with the film.",
    deliverables: [
      "10-15 second cinematic roller edit",
      "10-15 edited photos from the same session",
      "Client-selected licensed music with edited sync",
      "Delivery formats for web and high-quality playback",
    ],
  },
  {
    title: "Cinematic Feature",
    category: "Flagship Film",
    subtitle: "Cinematic Film + Photos",
    price: "$350",
    startPrice: "Starting at $350",
    turnaround: "7-14 days",
    service: "Cinematic Feature",
    image: "/assets/black-fpace.png",
    imageAlt: "Cinematic feature and photo bundle sample",
    desc: "A flagship edit for builds and brands that need atmosphere, rhythm, and range. Sequences layer detail, environment, and motion; optional drone shots add scale when the location supports it.",
    deliverables: [
      "30-60 second cinematic film with structured story beats",
      "Layered sequences, including detail and environment coverage",
      "Drone segments when location, weather, and regulations allow",
      "10-15 photos graded to match the film",
      "Digital delivery with formats suited for web and presentations",
    ],
  },
];

const CUSTOM_SERVICE = "Custom / multiple services";

const SERVICE_OPTIONS = [...PACKAGES.map((p) => p.service), CUSTOM_SERVICE];

export default function MediaServices() {
  const [detailIndex, setDetailIndex] = useState<number | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [formService, setFormService] = useState("");
  const [confirmLead, setConfirmLead] = useState<string | null>(null);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const detail = detailIndex !== null ? PACKAGES[detailIndex] : null;

  useEffect(() => {
    const anyOpen = detailIndex !== null || formOpen;
    document.body.classList.toggle("kk-modal-open", anyOpen);
    return () => document.body.classList.remove("kk-modal-open");
  }, [detailIndex, formOpen]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      if (formOpen) setFormOpen(false);
      else if (detailIndex !== null) setDetailIndex(null);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [formOpen, detailIndex]);

  function openForm(service: string) {
    setFormError("");
    setConfirmLead(null);
    setFormService(service || "");
    setFormOpen(true);
  }

  function requestFromDetail() {
    const service = detail?.service ?? "";
    setDetailIndex(null);
    openForm(service);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError("");

    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    setSubmitting(true);
    const fd = new FormData(form);
    const name = String(fd.get("name") ?? "");
    const payload = {
      name,
      phone: fd.get("phone"),
      service: fd.get("service"),
      date: fd.get("date"),
      preferredTiming: fd.get("preferredTiming"),
      location: fd.get("location"),
      vehicleNotes: fd.get("vehicleNotes"),
      extraNotes: fd.get("extraNotes"),
      website: fd.get("website"),
    };

    try {
      const res = await fetch("/api/public-booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data?.ok) {
        setConfirmLead(
          (name ? "Thanks, " + name + "! " : "Thanks! ") +
            "Your request is in and our team has the details."
        );
        form.reset();
      } else {
        setFormError(data?.error || "Something went wrong. Try again or email us.");
      }
    } catch {
      setFormError("Network error. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <div className="package-grid" id="package-grid">
        {PACKAGES.map((p, i) => (
          <article
            key={p.title}
            className="package-card"
            tabIndex={0}
            role="button"
            aria-label={`${p.title} package. View details.`}
            onClick={() => setDetailIndex(i)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setDetailIndex(i);
              }
            }}
          >
            <div className="package-card-top">
              <span className="package-pill">{p.category}</span>
              <span className="package-plus" aria-hidden="true">
                +
              </span>
              <h3 className="package-title">{p.title}</h3>
              <p className="package-startprice">{p.startPrice}</p>
            </div>
            <div
              className="package-visual"
              style={{ backgroundImage: `url(${p.image})` }}
              role="img"
              aria-label={p.imageAlt}
            ></div>
            <span className="package-cta">
              View Package{" "}
              <span className="arrow" aria-hidden="true">
                →
              </span>
            </span>
          </article>
        ))}
      </div>

      <aside className="custom-disclaimer" aria-label="Custom project inquiry">
        <div className="custom-disclaimer-content">
          <p className="custom-disclaimer-label">Need something different?</p>
          <p className="custom-disclaimer-text">
            Multiple cars, a full event, or a bundle of services in mind? Tell us what you&apos;re
            picturing and we&apos;ll scope a custom shoot and quote after a quick chat.
          </p>
        </div>
        <button
          type="button"
          className="kk-btn custom-disclaimer-btn"
          onClick={() => openForm(CUSTOM_SERVICE)}
        >
          Send Request
        </button>
      </aside>

      {/* Package detail popup */}
      <div className="kk-modal detail-modal" id="detail-modal" hidden={!detail}>
        <div className="kk-modal-backdrop" onClick={() => setDetailIndex(null)} tabIndex={-1}></div>
        <div
          className="detail-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="detail-title"
          tabIndex={-1}
        >
          <button
            type="button"
            className="kk-modal-close"
            aria-label="Close package details"
            onClick={() => setDetailIndex(null)}
          >
            <span aria-hidden="true">&times;</span>
          </button>

          <div className="detail-phone-col">
            <div className="phone-3d">
              <div className="phone-screen">
                <span className="phone-notch"></span>
                <div
                  className="reel-poster-ph"
                  id="detail-reel-ph"
                  style={
                    detail
                      ? {
                          backgroundImage: `url(${detail.image})`,
                          backgroundSize: "cover",
                          backgroundPosition: "center",
                        }
                      : undefined
                  }
                ></div>
                <div className="reel-play" aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
                <div className="ig-overlay" aria-hidden="true">
                  <div className="ig-top">
                    <span className="ig-reels-label">Reels</span>
                  </div>
                  <div className="ig-actions">
                    <div className="ig-action">
                      <svg viewBox="0 0 24 24">
                        <path d="M12 21s-7.5-4.6-10-9.3C.5 8.2 2.3 5 5.5 5 8 5 9.5 6.8 12 9c2.5-2.2 4-4 6.5-4 3.2 0 5 3.2 3.5 6.7C19.5 16.4 12 21 12 21z" />
                      </svg>
                      <span>1.2k</span>
                    </div>
                    <div className="ig-action">
                      <svg viewBox="0 0 24 24">
                        <path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.5L3 21l2-5.4A8.5 8.5 0 1 1 21 11.5z" />
                      </svg>
                      <span>84</span>
                    </div>
                    <div className="ig-action">
                      <svg viewBox="0 0 24 24">
                        <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z" />
                      </svg>
                      <span>Share</span>
                    </div>
                    <div className="ig-action">
                      <svg viewBox="0 0 24 24">
                        <path d="M6 3h12v18l-6-4-6 4z" />
                      </svg>
                    </div>
                  </div>
                  <div className="ig-user">
                    <span className="ig-avatar"></span>
                    <span className="ig-user-name">kaizenkulture.media</span>
                  </div>
                  <p className="ig-caption" id="detail-ig-caption">
                    {detail ? `${detail.title} — Kaizen Media` : ""}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="detail-card">
            <div
              className="detail-image"
              id="detail-image"
              style={detail ? { backgroundImage: `url(${detail.image})` } : undefined}
              role="img"
              aria-label={detail?.imageAlt ?? ""}
            ></div>
            <h2 className="detail-title" id="detail-title">
              {detail?.title}
            </h2>
            <p className="detail-subtitle" id="detail-subtitle">
              {detail?.subtitle}
            </p>
            <div className="detail-divider"></div>
            <div className="detail-split">
              <div className="detail-meta-col">
                <div className="detail-meta-tag">
                  <span className="meta-label">Starting price</span>
                  <span className="meta-value" id="detail-price">
                    {detail?.price}
                  </span>
                </div>
                <div className="detail-meta-tag">
                  <span className="meta-label">Turnaround time</span>
                  <span className="meta-value" id="detail-turnaround">
                    {detail?.turnaround}
                  </span>
                </div>
              </div>
              <div className="detail-desc-col">
                <p className="detail-desc" id="detail-desc">
                  {detail?.desc}
                </p>
                <p className="detail-deliv-label">Deliverables</p>
                <ul className="detail-deliv-list" id="detail-deliverables">
                  {detail?.deliverables.map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="detail-actions">
              <button
                type="button"
                className="kk-btn kk-btn-full"
                id="detail-request-btn"
                onClick={requestFromDetail}
              >
                Send Request
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Request form + confirmation popup */}
      <div className="kk-modal form-modal" id="form-modal" hidden={!formOpen}>
        <div className="kk-modal-backdrop" onClick={() => setFormOpen(false)} tabIndex={-1}></div>
        <div
          className="form-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="form-title"
          tabIndex={-1}
        >
          <button
            type="button"
            className="kk-modal-close"
            aria-label="Close request form"
            onClick={() => setFormOpen(false)}
          >
            <span aria-hidden="true">&times;</span>
          </button>

          <div id="form-view" hidden={!!confirmLead}>
            <p className="form-eyebrow">Booking request</p>
            <h2 className="form-title" id="form-title">
              Request: <span id="form-service-name">{formService || "a session"}</span>
            </h2>
            <p className="form-lead">
              Share a few details and your request lands on our team calendar. We follow up to
              confirm scheduling and lock in your shoot.
            </p>
            <form id="media-form" noValidate onSubmit={handleSubmit}>
              <div className="hp-field" aria-hidden="true">
                <label htmlFor="media-website">Website</label>
                <input type="text" id="media-website" name="website" tabIndex={-1} autoComplete="off" />
              </div>
              <div className="form-grid">
                <div className="form-field">
                  <label htmlFor="media-name">
                    Name <span className="req">*</span>
                  </label>
                  <input
                    id="media-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    maxLength={120}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="media-phone">
                    Phone <span className="req">*</span>
                  </label>
                  <input
                    id="media-phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    required
                    maxLength={40}
                  />
                </div>
                <div className="form-field form-field-wide">
                  <label htmlFor="media-service">
                    Service <span className="req">*</span>
                  </label>
                  <select
                    id="media-service"
                    name="service"
                    required
                    value={formService}
                    onChange={(e) => setFormService(e.target.value)}
                  >
                    <option value="" disabled>
                      Select a package
                    </option>
                    {SERVICE_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label htmlFor="media-date">
                    Preferred date <span className="req">*</span>
                  </label>
                  <input id="media-date" name="date" type="date" required />
                </div>
                <div className="form-field">
                  <label htmlFor="media-timing">Time or timeframe</label>
                  <input
                    id="media-timing"
                    name="preferredTiming"
                    type="text"
                    placeholder="e.g. morning, weekend of May 10"
                    maxLength={200}
                  />
                </div>
                <div className="form-field form-field-wide">
                  <label htmlFor="media-location">Location or meet</label>
                  <input
                    id="media-location"
                    name="location"
                    type="text"
                    maxLength={200}
                    placeholder="City or meet spot"
                  />
                </div>
                <div className="form-field form-field-wide">
                  <label htmlFor="media-vehicle">Vehicle / project notes</label>
                  <textarea
                    id="media-vehicle"
                    name="vehicleNotes"
                    rows={2}
                    maxLength={300}
                    placeholder="Year, make, model, color, mods, or the look you want."
                  ></textarea>
                </div>
                <div className="form-field form-field-wide">
                  <label htmlFor="media-extra">Anything else</label>
                  <textarea
                    id="media-extra"
                    name="extraNotes"
                    rows={2}
                    maxLength={300}
                    placeholder="Other details we should know."
                  ></textarea>
                </div>
              </div>
              <p
                id="form-message"
                className={`form-message${formError ? " is-error" : ""}`}
                role="status"
                aria-live="polite"
              >
                {formError}
              </p>
              <div className="form-actions">
                <button type="submit" className="kk-btn kk-btn-full" id="form-submit" disabled={submitting}>
                  Send Request
                </button>
              </div>
            </form>
          </div>

          <div id="confirm-view" hidden={!confirmLead}>
            <div className="confirm-screen">
              <div className="confirm-check" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </div>
              <h2 className="confirm-title" id="confirm-title">
                Request received
              </h2>
              <p className="confirm-lead" id="confirm-lead">
                {confirmLead ??
                  "Thanks for reaching out. Your request is in and our team has the details."}
              </p>
              <div className="confirm-steps">
                <div className="confirm-step">
                  <span className="step-num">1</span>
                  <span className="step-text">
                    We review your request
                    <span>Our team looks over your service, vehicle, and preferred date.</span>
                  </span>
                </div>
                <div className="confirm-step">
                  <span className="step-num">2</span>
                  <span className="step-text">
                    We confirm the details
                    <span>We reach out to lock in timing, location, and any specifics.</span>
                  </span>
                </div>
                <div className="confirm-step">
                  <span className="step-num">3</span>
                  <span className="step-text">
                    We lock it in and shoot
                    <span>Once confirmed, your date is set and we get to work on your content.</span>
                  </span>
                </div>
              </div>
              <button type="button" className="kk-btn" onClick={() => setFormOpen(false)}>
                Done
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
