import type { Metadata } from "next";
import SiteNav from "../components/SiteNav";
import ChatWidget from "../components/ChatWidget";
import BusinessPackages from "./BusinessPackages";
import "../styles/business.css";

export const metadata: Metadata = {
  title: "Kaizen Media for Business | Kaizen Kulture",
  description:
    "Media packages for businesses, brands, and organizations: promo films, social content, event coverage, and monthly content from Kaizen Media.",
};

export default function BusinessPage() {
  return (
    <>
      <header className="page-header">
        <SiteNav />
        <div className="container hero">
          <p className="label">Kaizen Media for Business</p>
          <h1>Media Built for Brands</h1>
          <p className="hero-intro">
            High-impact photo and video packages for businesses, brands, and organizations. Pick a
            package, preview the style, and send a request — we follow up with a call to lock in the
            details.
          </p>
        </div>
      </header>

      <main>
        <section className="section packages-section">
          <div className="container">
            <div className="packages-head">
              <p className="label">Business Packages</p>
              <h2>Choose your media package</h2>
              <p className="packages-sub">
                Each option includes a clear set of deliverables, a starting price, and a turnaround
                window. Tap any package to see the full breakdown and send a request.
              </p>
            </div>

            <BusinessPackages />
          </div>
        </section>
      </main>

      <footer>
        <div className="container footer-inner">
          <p>
            For business inquiries:{" "}
            <a href="mailto:admin@kaizen-kulture.com">admin@kaizen-kulture.com</a>
          </p>
          <p>Kaizen Media | Tampa, FL</p>
        </div>
      </footer>

      <ChatWidget />
    </>
  );
}
