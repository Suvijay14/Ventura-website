import Link from "next/link";
import PlatformVisualization from "@/components/PlatformVisualization";
import ProductScreenshots from "@/components/ProductScreenshots";

export default function HomePage() {
  return (
    <main>
      {/* Hero - Two-column: content left (60%), stats right (40%) */}
      <section className="pt-32 pb-20 md:pb-32 bg-white min-h-[calc(100vh-5rem)] flex items-center">
        <div className="max-w-[1400px] mx-auto px-8 lg:px-20 w-full">
          <div className="grid lg:grid-cols-5 gap-12 lg:gap-16 items-center">
            {/* LEFT COLUMN - 60% (3/5 columns) */}
            <div className="lg:col-span-3">
              <p className="text-[11px] uppercase tracking-[0.15em] font-semibold text-[#64748b] mb-6">
                Regulatory Compliance Advisory
              </p>
              <h1 className="text-[44px] sm:text-[56px] lg:text-[64px] font-light leading-[1.1] tracking-[-0.02em] text-[#0f172a] mb-6">
                Know what your AI code has to prove under the EU AI Act
              </h1>
              <p className="text-lg md:text-xl text-[#475569] leading-relaxed mb-8 max-w-xl">
                Ventura scans your source code, shows which duties may apply to
                your AI systems and drafts the evidence your legal team needs
                to review.
              </p>
              <div className="grid md:grid-cols-2 gap-4 mb-10">
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-[#64748b] mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-[#475569]">Focused on Articles 9 to 15, 17 and 50</span>
                </div>
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-[#64748b] mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-[#475569]">Findings linked to the line of code</span>
                </div>
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-[#64748b] mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-[#475569]">Free self-assessment available now</span>
                </div>
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-[#64748b] mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-[#475569]">Supports legal review, does not replace it</span>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/get-started"
                  className="inline-flex items-center justify-center px-8 py-4 bg-[#0f172a] text-white text-[15px] font-medium hover:bg-[#1e293b] transition-colors"
                >
                  Schedule Consultation
                </Link>
                <Link
                  href="/demo"
                  className="inline-flex items-center justify-center px-8 py-4 border-2 border-[#0f172a] text-[#0f172a] text-[15px] font-medium hover:bg-[#0f172a] hover:text-white transition-colors"
                >
                  See Demo
                </Link>
              </div>
            </div>

            {/* RIGHT COLUMN - 40% (2/5 columns) - Stats cards */}
            <div className="lg:col-span-2">
              <div className="space-y-6">
                <div className="bg-[#f8fafc] p-8 rounded-2xl border border-[#e2e8f0] shadow-sm">
                  <div className="text-3xl sm:text-4xl font-light text-[#0f172a] mb-2">€15M or 3%</div>
                  <p className="text-[#64748b] text-base">
                    Maximum fine for high-risk and transparency breaches. For
                    prohibited practices it is €35M or 7% of worldwide turnover.
                    The higher figure applies, or the lower one for SMEs.
                  </p>
                </div>
                <div className="bg-[#f8fafc] p-8 rounded-2xl border border-[#e2e8f0] shadow-sm">
                  <div className="text-3xl sm:text-4xl font-light text-[#0f172a] mb-2">In force now</div>
                  <p className="text-[#64748b] text-base">Transparency duties under Article 50, since 2 August 2026</p>
                </div>
                <div className="bg-[#f8fafc] p-8 rounded-2xl border border-[#e2e8f0] shadow-sm">
                  <div className="text-3xl sm:text-4xl font-light text-[#0f172a] mb-2">2 December 2027</div>
                  <p className="text-[#64748b] text-base">
                    Annex III high-risk duties apply. For AI in regulated
                    products (Annex I): 2 August 2028.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ProductScreenshots />

      {/* Platform Visualization - Circular Workflow */}
      <div id="platform" className="scroll-mt-20">
        <PlatformVisualization />
      </div>

      {/* Before/After Code Example */}
      <section className="py-20 bg-white border-t border-[#e2e8f0]">
        <div className="max-w-[1400px] mx-auto px-8 lg:px-20">
          <h2 className="text-3xl font-light text-[#0f172a] text-center mb-4">
            What a Finding Looks Like
          </h2>
          <p className="text-[#64748b] text-center mb-12 max-w-[600px] mx-auto">
            Sample data. Article 10 does not ban a feature. It asks high-risk providers to examine their data for bias, so a finding asks for evidence.
          </p>
          <div className="grid md:grid-cols-2 gap-8 max-w-[900px] mx-auto">
            <div className="border border-[#e2e8f0] bg-[#f8fafc] rounded-lg overflow-hidden">
              <div className="px-4 py-2 bg-[#f1f5f9] border-b border-[#e2e8f0] flex items-center gap-2">
                <svg className="w-4 h-4 text-[#64748b]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span className="text-sm font-semibold text-[#475569]">Before: needs review</span>
              </div>
              <pre className="p-6 text-sm font-mono text-[#475569] overflow-x-auto">
{`features = [
  'age',      # sensitive feature
  'gender'    # sensitive feature
]
# No bias test found
# See Article 10(2)(f)`}
              </pre>
            </div>
            <div className="border border-emerald-200 bg-emerald-50/30 rounded-lg overflow-hidden">
              <div className="px-4 py-2 bg-emerald-100 border-b border-emerald-200 flex items-center gap-2">
                <svg className="w-4 h-4 text-[#64748b]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-sm font-semibold text-[#475569]">After: evidence recorded</span>
              </div>
              <pre className="p-6 text-sm font-mono text-[#475569] overflow-x-auto">
{`check_bias(
  df,
  groups=['age', 'gender'],
  report='bias_report.json'
)
# Reviewer sign-off recorded`}
              </pre>
            </div>
          </div>
          <div className="text-center mt-8">
            <Link
              href="/demo"
              className="inline-block px-6 py-3 bg-[#0f172a] text-white text-sm font-medium rounded hover:bg-[#1e293b] transition-colors"
            >
              Try the sample demo
            </Link>
          </div>
        </div>
      </section>

      {/* Latest Updates */}
      <section className="py-16 bg-white">
        <div className="max-w-[1400px] mx-auto px-8 lg:px-20">
          <h2 className="text-3xl font-light text-[#0f172a] mb-12">
            Latest Updates
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <Link href="/news/high-risk-december-2027" className="block group">
              <span className="inline-block px-3 py-1 bg-[#f1f5f9] text-[#64748b] text-xs font-semibold rounded mb-3">
                Regulatory
              </span>
              <h3 className="text-xl font-semibold text-[#0f172a] mb-2 group-hover:text-[#0f172a] transition-colors">
                High-Risk Deadlines Moved
              </h3>
              <p className="text-sm text-[#64748b] mb-2">24 July 2026</p>
              <p className="text-[#475569] text-sm">
                Annex III duties now apply from 2 December 2027...
              </p>
            </Link>
            <Link href="/news/transparency-august-2026" className="block group">
              <span className="inline-block px-3 py-1 bg-[#f1f5f9] text-[#64748b] text-xs font-semibold rounded mb-3">
                Regulatory
              </span>
              <h3 className="text-xl font-semibold text-[#0f172a] mb-2 group-hover:text-[#0f172a] transition-colors">
                Transparency Duties Apply
              </h3>
              <p className="text-sm text-[#64748b] mb-2">2 August 2026</p>
              <p className="text-[#475569] text-sm">
                Article 50 disclosure duties are now in force...
              </p>
            </Link>
            <Link href="/news/prohibited-deadline" className="block group">
              <span className="inline-block px-3 py-1 bg-[#f1f5f9] text-[#64748b] text-xs font-semibold rounded mb-3">
                Regulatory
              </span>
              <h3 className="text-xl font-semibold text-[#0f172a] mb-2 group-hover:text-[#0f172a] transition-colors">
                Prohibited Practices
              </h3>
              <p className="text-sm text-[#64748b] mb-2">2 February 2025</p>
              <p className="text-[#475569] text-sm">
                Provisions on prohibited AI practices came into force...
              </p>
            </Link>
          </div>
          <div className="text-center mt-12">
            <Link
              href="/news"
              className="text-[#0f172a] font-medium hover:underline"
            >
              View all updates →
            </Link>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 bg-white">
        <div className="max-w-[600px] mx-auto px-8 lg:px-20 text-center">
          <h2 className="text-4xl font-light text-[#0f172a] mb-6">
            Begin Your Compliance Journey
          </h2>
          <p className="text-xl text-[#64748b] mb-8">
            Schedule a consultation to discuss your organization&apos;s EU AI
            Act requirements
          </p>
          <Link
            href="/get-started"
            className="inline-block px-8 py-4 bg-[#0f172a] text-white text-[15px] font-medium rounded hover:bg-[#1e293b] transition-colors"
          >
            Schedule Consultation
          </Link>
        </div>
      </section>
    </main>
  );
}
