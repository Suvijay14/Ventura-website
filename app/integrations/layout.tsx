import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Integrations | Ventura",
  description:
    "Planned Ventura integrations, including GitHub, GitLab, VS Code, Slack and Jenkins.",
};

export default function IntegrationsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
