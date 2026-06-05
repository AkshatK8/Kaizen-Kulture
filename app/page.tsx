import Link from "next/link";
import SiteNav from "./components/SiteNav";
import ChatWidget from "./components/ChatWidget";
import "./styles/styles.css";

export default function HomePage() {
  const year = new Date().getFullYear();

  return (
    <>
      <header className="site-header">
        <div className="overlay"></div>
        <SiteNav />

        <section className="hero container">
          <p className="eyebrow">Kaizen Kulture</p>
          <h1>Continuous improvement, Driven by Kulture</h1>
          <p className="hero-copy">
            A community built on discipline, intention, and growth. We unite people who choose
            progress over noise and purpose over chaos.
          </p>
          <div className="hero-actions">
            <a className="button primary" href="#about">
              Explore the Standard
            </a>
            <Link className="button ghost" href="/media">
              View Media
            </Link>
            <a
              className="button secondary"
              href="https://www.instagram.com/kaizenkulture.media?igsh=ajFpc3MxeHY4N3R0"
              target="_blank"
              rel="noopener noreferrer"
            >
              Follow on Instagram
            </a>
          </div>
        </section>
      </header>

      <main>
        <section id="about" className="section dark">
          <div className="container two-column">
            <div>
              <p className="section-label">About Kaizen Kulture</p>
              <h2>More Than Cars. A Standard for Growth.</h2>
            </div>
            <div className="stack">
              <p>
                Kaizen Kulture is founded on continuous improvement: becoming better every single
                day. What began with a shared love for automotive culture has evolved into a
                purpose-driven community.
              </p>
              <p>
                In a scene where attention often rewards chaos, we represent a cleaner path. Our
                meets, our content, and our presence are intentional, respectful, and focused on
                progression.
              </p>
            </div>
          </div>
        </section>

        <section id="pillars" className="section">
          <div className="container">
            <p className="section-label">Our Pillars</p>
            <h2>How We Show Up</h2>
            <div className="cards">
              <article className="card">
                <h3>Discipline</h3>
                <p>Consistency in action. Showing up with intention and refining the craft every day.</p>
              </article>
              <article className="card">
                <h3>Respect</h3>
                <p>Respect for the scene, the people, and the process that builds real culture over time.</p>
              </article>
              <article className="card">
                <h3>Purpose</h3>
                <p>No reckless behavior, no unnecessary noise. Every move reflects a standard.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="section showcase">
          <div className="container">
            <p className="section-label">The Atmosphere</p>
            <h2>Cinematic Energy. Focused Execution.</h2>
            <div className="photo-grid">
              <figure className="photo one" role="img" aria-label="Sports car at dusk"></figure>
              <figure className="photo two" role="img" aria-label="Red sports car close-up"></figure>
              <figure className="photo three" role="img" aria-label="Night city supercar scene"></figure>
            </div>
          </div>
        </section>

        <section className="section manifesto">
          <div className="container manifesto-box">
            <p className="section-label">The Manifesto</p>
            <p className="quote">This is more than a group.</p>
            <p className="quote">It is a mindset.</p>
            <p className="quote">It is a standard.</p>
            <h2>It is Kaizen.</h2>
          </div>
        </section>

        <section className="section media-cta">
          <div className="container media-cta-box">
            <p className="section-label">Kaizen Media</p>
            <h2>Automotive Photography &amp; Cinematic Video</h2>
            <p>
              From rolling shots to full cinematic features, Kaizen Media captures purpose, motion,
              and style with clean execution.
            </p>
            <Link className="button primary" href="/media">
              Media
            </Link>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <p>© {year} Kaizen Kulture. All rights reserved.</p>
          <p>Built for progress.</p>
        </div>
      </footer>

      <ChatWidget />
    </>
  );
}
