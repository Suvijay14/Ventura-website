import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Request a Demo | Ventura",
  description:
    "Try the Ventura mock-up on sample code, or request a personalized demo.",
};

export default function DemoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
