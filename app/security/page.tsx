import Link from "next/link";

export const metadata = {
  title: "Security & Privacy | Ventura",
  description:
    "How Ventura is being designed to keep source code private during EU AI Act checks.",
};

export default function SecurityPage() {
  return (
    <main>
      <section className="pt-32 pb-16 bg-white">
        <div className="max-w-[900px] mx-auto px-8 lg:px-20 text-center">
          <p className="text-[11px] uppercase tracking-[0.15em] font-semibold text-[#64748b] mb-4">
            Security & Privacy
          </p>
          <h1 className="text-[48px] sm:text-[56px] font-light leading-[1.2] text-[#0f172a] mb-6">
            Privacy by Design
          </h1>
          <p className="text-xl text-[#64748b]">
            The Ventura scanner is in development. This is how we are designing it.
          </p>
        </div>
      </section>

      <section className="py-16 bg-[#f8fafc]">
        <div className="max-w-[800px] mx-auto px-8 lg:px-20 space-y-16">
          <div>
            <h2 className="text-2xl font-light text-[#0f172a] mb-4">
              Local Scanning
            </h2>
            <p className="text-[#475569] leading-relaxed mb-4">
              The scanner is being designed to run on your own machine or inside your own build pipeline, so that your source code does not need to be uploaded to Ventura.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-light text-[#0f172a] mb-4">
              Before Release
            </h2>
            <p className="text-[#475569] leading-relaxed mb-4">
              We will publish what the scanner reads, what it stores and whether it makes any network calls before asking anyone to run it on real code.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-light text-[#0f172a] mb-4">
              Certifications
            </h2>
            <p className="text-[#475569] leading-relaxed mb-4">
              Ventura does not hold any security certifications today. If that changes, we will say which one, its scope and its date.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-light text-[#0f172a] mb-4">
              This Website
            </h2>
            <p className="text-[#475569] leading-relaxed mb-4">
              The code demo on this site runs in your browser on sample code. If you request a demo, we store the email address, name and company you enter so that we can reply.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-[600px] mx-auto px-8 lg:px-20 text-center">
          <p className="text-[#64748b] mb-6">
            Questions about security or privacy?
          </p>
          <Link
            href="/contact"
            className="inline-block px-8 py-4 bg-[#0f172a] text-white text-[15px] font-medium rounded hover:bg-[#1e293b] transition-colors"
          >
            Contact Us
          </Link>
        </div>
      </section>
    </main>
  );
}
