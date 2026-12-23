import Image, { type StaticImageData } from "next/image";
import finding from "@/public/screenshots/finding.png";
import risk from "@/public/screenshots/risk.png";
import bias from "@/public/screenshots/bias.png";
import technicalFile from "@/public/screenshots/technical-file.png";

const shots: { image: StaticImageData; title: string; text: string; alt: string }[] = [
  {
    image: finding,
    title: "Findings you can check",
    text: "Each finding shows the file, the line, the article behind it and a next step.",
    alt: "A Ventura finding: age, gender and race used as features in train_model.py, line 6, linked to Article 10(2)(f)",
  },
  {
    image: risk,
    title: "A suggested risk class, with reasons",
    text: "Answer a short set of questions to see the likely class, the duties that may apply and their dates.",
    alt: "Ventura's suggested risk class, High-risk, with its reasons and a table of duties",
  },
  {
    image: bias,
    title: "A bias check on your system's decisions",
    text: "Compare outcomes across groups such as gender or age. Large gaps are marked for review.",
    alt: "Ventura's bias check: women got the good outcome 37.3% of the time and men 52.7%, marked Needs review",
  },
  {
    image: technicalFile,
    title: "A first draft of the technical file",
    text: "Ventura fills in what it can for Annex IV and marks every gap for a person to complete.",
    alt: "Ventura's Annex IV technical file draft: 1 field filled in, 9 started and 19 not started, of 29",
  },
];

export default function ProductScreenshots() {
  return (
    <section id="product" className="scroll-mt-20 py-20 bg-white border-t border-[#e2e8f0]">
      <div className="max-w-[1400px] mx-auto px-8 lg:px-20">
        <h2 className="text-4xl md:text-5xl font-light text-[#0f172a] text-center mb-4">
          Inside the Ventura App
        </h2>
        <p className="text-xl text-[#64748b] text-center mb-16 max-w-[720px] mx-auto">
          An early version for Mac. It scans your code on your own computer and
          does not upload it.
        </p>
        <div className="space-y-16 lg:space-y-24">
          {shots.map(({ image, title, text, alt }, i) => (
            <div key={title} className="grid lg:grid-cols-3 gap-8 lg:gap-14 items-center">
              <div className={i % 2 ? "lg:order-last" : ""}>
                <h3 className="text-2xl font-light text-[#0f172a] mb-3">{title}</h3>
                <p className="text-lg text-[#475569] leading-relaxed">{text}</p>
              </div>
              <a
                href={image.src}
                target="_blank"
                rel="noopener"
                className="lg:col-span-2 block rounded-xl overflow-hidden border border-[#e2e8f0] shadow-lg"
              >
                <Image src={image} alt={alt} sizes="(min-width: 1024px) 820px, 100vw" className="w-full h-auto" />
              </a>
            </div>
          ))}
        </div>
        <p className="text-sm text-[#64748b] text-center mt-16 max-w-[720px] mx-auto">
          Real screenshots, with a made-up hiring system and made-up data.
          Results are for human and legal review. They are not legal advice.
        </p>
      </div>
    </section>
  );
}
