import type { Metadata } from "next";
import "./styles/chalkboard.css";

export const metadata: Metadata = {
  title: "Kaizen Kulture",
  description:
    "Kaizen Kulture is a community grounded in continuous improvement, discipline, and purpose.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700;800&family=Oxanium:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
