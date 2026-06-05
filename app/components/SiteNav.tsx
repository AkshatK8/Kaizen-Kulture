import Link from "next/link";
import "../styles/header.css";

export default function SiteNav() {
  return (
    <div className="site-nav-shell container">
      <nav className="top-nav">
        <Link className="brand" href="/">
          Kaizen Kulture
        </Link>
        <div className="nav-links">
          <Link className="nav-button" href="/media">
            Individual
          </Link>
          <Link className="nav-button" href="/showcase">
            Showcase
          </Link>
          <Link className="nav-button" href="/business">
            Business
          </Link>
          <Link className="nav-button" href="/admin">
            Admin
          </Link>
        </div>
      </nav>
    </div>
  );
}
