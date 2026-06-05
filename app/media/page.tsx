import type { Metadata } from "next";
import SiteNav from "../components/SiteNav";
import ChatWidget from "../components/ChatWidget";
import MediaServices from "./MediaServices";
import "../styles/media.css";
import "../styles/business.css";

export const metadata: Metadata = {
  title: "Kaizen Media | Kaizen Kulture",
  description: "Kaizen Media offers automotive photography and cinematic video services.",
};

export default function MediaPage() {
  return (
    <>
      <header className="page-header">
        <SiteNav />
        <div className="container hero">
          <p className="label">Kaizen Media</p>
          <h1>Automotive Visuals with Purpose</h1>
          <p className="hero-intro">
            Professional automotive photography and cinematic video built for brands, builds, and
            creators who want polished, high-impact content. Pick a service, preview the style, and
            send a request to lock in your shoot.
          </p>
        </div>
      </header>

      <main>
        <section className="section services-section">
          <div className="container">
            <div className="section-head">
              <p className="label">Services Menu</p>
              <h2>Automotive Media Pricing</h2>
              <p className="section-sub">
                Each option lists what you get, a starting price, and a turnaround window. Tap any
                service to see the full breakdown and a sample frame.
              </p>
            </div>

            <MediaServices />

            <div className="addons">
              <h3>Add-ons</h3>
              <ul>
                <li>Rush video delivery: +$50</li>
                <li>Extra 10 seconds of video: +$50</li>
                <li>Same-day photo editing: +$25</li>
                <li>Engine audio integration: +$25</li>
              </ul>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="container footer-inner">
          <p>
            For bookings: <a href="mailto:admin@kaizen-kulture.com">admin@kaizen-kulture.com</a>
          </p>
          <p>Kaizen Media | Tampa, FL</p>
        </div>
      </footer>

      <ChatWidget />
    </>
  );
}
