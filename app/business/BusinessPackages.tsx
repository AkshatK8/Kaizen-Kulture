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
  visualPh: string;
  desc: string;
  deliverables: string[];
}

const PACKAGES: Package[] = [
  {
    title: "Business Promo",
    category: "For Brands & Local Businesses",
    subtitle: "Brand Promo Film",
    price: "$250",
    startPrice: "Starting at $250",
    turnaround: "7-10 days",
    service: "Business Promo",
    visualPh: "Promo preview",
    desc: "A polished promo film that introduces your brand, product, or space in under a minute. We plan the shot list with you, shoot on location, and deliver a scroll-stopping edit plus matching stills for your site and socials.",
    deliverables: [
      "30-60 second promo video, edited and color graded",
      "8-10 edited photos from the same session",
      "Vertical and horizontal exports for web and social",
      "One round of revisions",
    ],
  },
  {
    title: "Social Media Content",
    category: "For Always-On Brands",
    subtitle: "Short-Form Content Batch",
    price: "$400",
    startPrice: "Starting at $400",
    turnaround: "7-14 days",
    service: "Social Media Content",
    visualPh: "Reels preview",
    desc: "A batch of short-form vertical content built to keep your feed active and on-brand. Perfect for reels, TikToks, and stories — shot in one session and delivered ready to post.",
    deliverables: [
      "3-5 short-form vertical clips (reels / TikTok / shorts)",
      "Hook-first edits with captions-ready exports",
      "Consistent color and pacing across the batch",
      "Optimized formats for every major platform",
    ],
  },
  {
    title: "Event Coverage",
    category: "For Launches & Events",
    subtitle: "On-Site Photo + Video",
    price: "$500",
    startPrice: "Starting at $500",
    turnaround: "7-14 days",
    service: "Event Coverage",
    visualPh: "Event preview",
    desc: "Full on-site coverage for launches, pop-ups, meets, and brand events. We capture the energy, the people, and the details, then deliver a highlight reel and a gallery you can use across every channel.",
    deliverables: [
      "On-site photo and video coverage (up to a half day)",
      "60-90 second highlight reel",
      "20-30 edited event photos",
      "Curated raw selects for your own use",
    ],
  },
  {
    title: "Monthly Content",
    category: "For Growing Brands",
    subtitle: "Recurring Retainer",
    price: "$800/mo",
    startPrice: "Starting at $800/mo",
    turnaround: "Rolling monthly",
    service: "Monthly Content",
    visualPh: "Monthly preview",
    desc: "A monthly retainer that keeps a steady stream of fresh content flowing. One shoot a month, a reliable mix of video and photos, and priority scheduling so your brand never goes quiet.",
    deliverables: [
      "One scheduled shoot per month",
      "Set number of reels and photos delivered monthly",
      "Priority booking and scheduling",
      "Consistent look and ongoing creative direction",
    ],
  },
];

const CUSTOM_MEDIA_SERVICE = "Custom Media";

const SERVICE_OPTIONS = [...PACKAGES.map((p) => p.service), CUSTOM_MEDIA_SERVICE];

export default function BusinessPackages() {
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
    const businessName = String(fd.get("businessName") ?? "");
    const payload = {
      kind: "business",
      businessName,
      name: fd.get("contactName"),
      phone: fd.get("phone"),
      email: fd.get("email"),
      service: fd.get("service"),
      date: fd.get("date"),
      budget: fd.get("budget"),
      location: fd.get("location"),
      projectDetails: fd.get("projectDetails"),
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
          (businessName ? "Thanks, " + businessName + "! " : "Thanks! ") +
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
            <div className="package-visual">
              <span className="package-visual-ph">{p.visualPh}</span>
            </div>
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
            Something bigger or more specific in mind? Multi-day shoots, campaigns, multiple
            locations, or a blend of services — we&apos;ll scope a custom package and quote after a
            quick call.
          </p>
        </div>
        <button
          type="button"
          className="kk-btn custom-disclaimer-btn"
          onClick={() => openForm(CUSTOM_MEDIA_SERVICE)}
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
                <div className="reel-poster-ph" id="detail-reel-ph">
                  <span>
                    Reel preview
                    <br />
                    coming soon
                  </span>
                </div>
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
            <div className="detail-image" id="detail-image">
              <span className="detail-image-ph">Package visual</span>
            </div>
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
            <p className="form-eyebrow">Business request</p>
            <h2 className="form-title" id="form-title">
              Request: <span id="form-service-name">{formService || "a package"}</span>
            </h2>
            <p className="form-lead">
              Share a few details and we&apos;ll reach out by phone to discuss scope, scheduling, and
              a final quote.
            </p>
            <form id="business-form" noValidate onSubmit={handleSubmit}>
              <div className="hp-field" aria-hidden="true">
                <label htmlFor="biz-website">Website</label>
                <input type="text" id="biz-website" name="website" tabIndex={-1} autoComplete="off" />
              </div>
              <div className="form-grid">
                <div className="form-field">
                  <label htmlFor="biz-business">
                    Business name <span className="req">*</span>
                  </label>
                  <input
                    id="biz-business"
                    name="businessName"
                    type="text"
                    autoComplete="organization"
                    required
                    maxLength={160}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="biz-contact">
                    Contact name <span className="req">*</span>
                  </label>
                  <input
                    id="biz-contact"
                    name="contactName"
                    type="text"
                    autoComplete="name"
                    required
                    maxLength={120}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="biz-phone">
                    Phone <span className="req">*</span>
                  </label>
                  <input
                    id="biz-phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    required
                    maxLength={40}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="biz-email">
                    Email <span className="req">*</span>
                  </label>
                  <input
                    id="biz-email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    required
                    maxLength={200}
                  />
                </div>
                <div className="form-field form-field-wide">
                  <label htmlFor="biz-service">
                    Service type <span className="req">*</span>
                  </label>
                  <select
                    id="biz-service"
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
                  <label htmlFor="biz-date">
                    Preferred date <span className="req">*</span>
                  </label>
                  <input id="biz-date" name="date" type="date" required />
                </div>
                <div className="form-field">
                  <label htmlFor="biz-budget">Budget (USD)</label>
                  <input
                    id="biz-budget"
                    name="budget"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    placeholder="e.g. 500"
                    maxLength={12}
                  />
                </div>
                <div className="form-field form-field-wide">
                  <label htmlFor="biz-location">Location</label>
                  <input
                    id="biz-location"
                    name="location"
                    type="text"
                    maxLength={200}
                    placeholder="City or venue"
                  />
                </div>
                <div className="form-field form-field-wide">
                  <label htmlFor="biz-details">Project details</label>
                  <textarea
                    id="biz-details"
                    name="projectDetails"
                    rows={3}
                    maxLength={800}
                    placeholder="Tell us about your brand, goals, and anything we should know."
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
                    <span>Our team looks over your goals, package, and preferred date.</span>
                  </span>
                </div>
                <div className="confirm-step">
                  <span className="step-num">2</span>
                  <span className="step-text">
                    We give you a call
                    <span>We&apos;ll phone you to discuss scope, scheduling, and a final quote.</span>
                  </span>
                </div>
                <div className="confirm-step">
                  <span className="step-num">3</span>
                  <span className="step-text">
                    We lock it in and create
                    <span>Once confirmed, we book your date and get to work on your content.</span>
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
