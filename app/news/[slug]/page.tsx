import Link from "next/link";
import { notFound } from "next/navigation";

const articles: Record<
  string,
  {
    title: string;
    date: string;
    category: string;
    content: string;
    source?: { label: string; href: string };
  }
> = {
  "prohibited-deadline": {
    title: "Prohibited Practices Deadline: February 2025",
    date: "2 February 2025",
    category: "Regulatory",
    content: `The EU AI Act's provisions on prohibited AI practices came into force. Systems using subliminal techniques, exploitation of vulnerabilities, or social scoring must be discontinued.

Article 5 of the regulation bans:
- Subliminal techniques beyond a person's consciousness
- Exploitation of vulnerabilities of specific groups
- Biometric categorization to infer sensitive attributes
- Social scoring
- Real-time remote biometric identification in public spaces for law enforcement (with limited exceptions)`,
  },
  "gpai-august-2025": {
    title: "GPAI Requirements: August 2025",
    date: "2 August 2025",
    category: "Regulatory",
    content: `Providers of general-purpose AI models face new obligations. Models with systemic risk must also carry out model evaluation, adversarial testing, and incident reporting.

The AI Office will designate GPAI models with systemic risk based on capabilities and impact. These models require:
- Model evaluation
- Adversarial testing
- Incident reporting
- Cybersecurity measures`,
  },
  "high-risk-december-2027": {
    title: "High-Risk Deadlines Moved to December 2027",
    date: "24 July 2026",
    category: "Regulatory",
    content: `The Digital Omnibus on AI was published in the Official Journal on 24 July 2026. It moved the main deadlines for high-risk AI systems.

Stand-alone high-risk systems listed in Annex III, such as recruitment and credit scoring, must now comply from 2 December 2027 instead of 2 August 2026.

AI systems covered by the EU product laws in Annex I, such as medical devices, must comply from 2 August 2028.`,
    source: {
      label: "White & Case: EU AI Omnibus enters into force",
      href: "https://www.whitecase.com/insight-alert/eu-ai-omnibus-enters-force-amending-ai-act",
    },
  },
  "transparency-august-2026": {
    title: "Transparency Duties Apply",
    date: "2 August 2026",
    category: "Regulatory",
    content: `Most of the transparency duties in Article 50 have applied since 2 August 2026. They include telling people when they are interacting with an AI system, and disclosing deepfakes.

Generative AI systems already on the market before that date had until 2 December 2026 to mark their output as AI-generated.`,
    source: {
      label: "White & Case: EU AI Omnibus enters into force",
      href: "https://www.whitecase.com/insight-alert/eu-ai-omnibus-enters-force-amending-ai-act",
    },
  },
  "new-prohibitions-december-2026": {
    title: "Two New Prohibited Practices",
    date: "2 December 2026",
    category: "Regulatory",
    content: `The Digital Omnibus on AI added two practices to the Article 5 ban, and both have applied since 2 December 2026.

They cover AI systems used to create non-consensual intimate imagery, including so-called nudifier apps, and child sexual abuse material.`,
    source: {
      label: "Orrick: Digital Omnibus finalizes 8 compliance changes",
      href: "https://www.orrick.com/en/Insights/2026/07/EU-AI-Act-Update-Digital-Omnibus-Finalizes-8-Compliance-Changes",
    },
  },
};

export async function generateStaticParams() {
  return Object.keys(articles).map((slug) => ({ slug }));
}

export default async function NewsArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = articles[slug];

  if (!article) notFound();

  return (
    <main>
      <article className="pt-32 pb-24 bg-white">
        <div className="max-w-[680px] mx-auto px-8 lg:px-20">
          <Link
            href="/news"
            className="text-sm text-[#64748b] hover:text-[#0f172a] mb-6 inline-block"
          >
            ← Back to News
          </Link>
          <span className="inline-block px-3 py-1 bg-[#f1f5f9] text-[#64748b] text-xs font-semibold rounded mb-4">
            {article.category}
          </span>
          <h1 className="text-[40px] font-light text-[#0f172a] mb-4">
            {article.title}
          </h1>
          <p className="text-[#64748b] mb-12">{article.date}</p>
          <div className="prose prose-slate max-w-none">
            {article.content.split("\n\n").map((para, i) => (
              <p key={i} className="text-[#475569] leading-relaxed mb-4">
                {para}
              </p>
            ))}
          </div>
          {article.source && (
            <p className="mt-8 text-sm text-[#64748b]">
              Source:{" "}
              <a
                href={article.source.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0f172a] hover:underline"
              >
                {article.source.label}
              </a>
            </p>
          )}
        </div>
      </article>
    </main>
  );
}
