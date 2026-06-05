import type { Metadata } from "next";
import SiteNav from "../components/SiteNav";
import ChatWidget from "../components/ChatWidget";
import "../styles/media.css";

export const metadata: Metadata = {
  title: "Showcase | Kaizen Kulture",
  description:
    "Recent automotive photography and cinematic video work from Kaizen Media — style, motion, and creative direction.",
};

export default function ShowcasePage() {
  return (
    <>
      <header className="page-header">
        <SiteNav />
        <div className="container hero">
          <p className="label">Showcase Work</p>
          <h1>Recent Style &amp; Creative Direction</h1>
          <p className="hero-intro">
            A look at recent automotive shoots — controlled light, clean motion, and atmospheric
            storytelling built for brands, builds, and creators.
          </p>
        </div>
      </header>

      <main>
        <section className="section showcase-section">
          <div className="container">
            <div className="section-head">
              <p className="label">Featured Work</p>
              <h2>Selected Shoots</h2>
              <p className="section-sub">
                A snapshot of the range we cover, from high-energy meets to cinematic build
                features.
              </p>
            </div>

            <div className="showcase-grid">
              <article className="showcase-card">
                <div className="visual visual-one"></div>
                <h3>Night Meet Coverage</h3>
                <p>High-energy meet coverage with controlled highlights and detail-driven framing.</p>
              </article>
              <article className="showcase-card">
                <div className="visual visual-two"></div>
                <h3>Rolling Motion</h3>
                <p>Dynamic motion visuals focused on clean movement, speed, and composition.</p>
              </article>
              <article className="showcase-card">
                <div className="visual visual-three"></div>
                <h3>Cinematic Build Features</h3>
                <p>Atmospheric storytelling for standout builds, events, and promotional campaigns.</p>
              </article>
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
