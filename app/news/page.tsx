import Link from "next/link";

const updates = [
  {
    id: "new-prohibitions-december-2026",
    category: "Regulatory",
    title: "Two New Prohibited Practices",
    date: "2 December 2026",
    excerpt:
      "AI systems that create non-consensual intimate imagery or child sexual abuse material are now covered by the Article 5 ban.",
    href: "/news/new-prohibitions-december-2026",
  },
  {
    id: "transparency-august-2026",
    category: "Regulatory",
    title: "Transparency Duties Apply",
    date: "2 August 2026",
    excerpt:
      "Article 50 disclosure duties are now in force, including telling people when they are dealing with an AI system.",
    href: "/news/transparency-august-2026",
  },
  {
    id: "high-risk-december-2027",
    category: "Regulatory",
    title: "High-Risk Deadlines Moved to December 2027",
    date: "24 July 2026",
    excerpt:
      "The Digital Omnibus on AI moved the Annex III high-risk duties from 2 August 2026 to 2 December 2027.",
    href: "/news/high-risk-december-2027",
  },
  {
    id: "gpai-august-2025",
    category: "Regulatory",
    title: "GPAI Requirements: August 2025",
    date: "2 August 2025",
    excerpt:
      "Providers of general-purpose AI models face new obligations. Models with systemic risk must also carry out model evaluation, adversarial testing, and incident reporting.",
    href: "/news/gpai-august-2025",
  },
  {
    id: "prohibited-deadline",
    category: "Regulatory",
    title: "Prohibited Practices Deadline: February 2025",
    date: "2 February 2025",
    excerpt:
      "The EU AI Act's provisions on prohibited AI practices came into force. Systems using subliminal techniques, exploitation of vulnerabilities, or social scoring must be discontinued.",
    href: "/news/prohibited-deadline",
  },
];

export const metadata = {
  title: "News & Updates | Ventura",
  description:
    "Regulatory updates and the EU AI Act implementation timeline.",
};

export default function NewsPage() {
  return (
    <main>
      <section className="pt-32 pb-16 bg-white">
        <div className="max-w-[900px] mx-auto px-8 lg:px-20 text-center">
          <p className="text-[11px] uppercase tracking-[0.15em] font-semibold text-[#64748b] mb-4">
            News & Updates
          </p>
          <h1 className="text-[48px] sm:text-[56px] font-light leading-[1.2] text-[#0f172a] mb-6">
            EU AI Act Timeline
          </h1>
          <p className="text-xl text-[#64748b]">
            Key dates and changes to the regulation
          </p>
        </div>
      </section>

      <section className="py-16 bg-[#f8fafc]">
        <div className="max-w-[800px] mx-auto px-8 lg:px-20">
          <div className="space-y-8">
            {updates.map((update) => (
              <Link
                key={update.id}
                href={update.href}
                className="block group"
              >
                <div className="bg-white border border-[#e2e8f0] rounded-lg p-6 hover:border-[#cbd5e1] transition-colors">
                  <div className="mb-3">
                    <span className="inline-block px-3 py-1 bg-[#f1f5f9] text-[#64748b] text-xs font-semibold rounded">
                      {update.category}
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold text-[#0f172a] mb-2 group-hover:text-[#1e3a8a] transition-colors">
                    {update.title}
                  </h3>
                  <p className="text-sm text-[#64748b] mb-2">{update.date}</p>
                  <p className="text-[#475569] text-sm leading-relaxed">
                    {update.excerpt}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
