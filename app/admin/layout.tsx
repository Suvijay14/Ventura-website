import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ventura | Private",
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="pt-20 min-h-screen">{children}</div>;
}
