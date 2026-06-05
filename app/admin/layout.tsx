import type { Metadata } from "next";
import "../styles/admin.css";

export const metadata: Metadata = {
  title: "Admin | Kaizen Kulture",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
