import Link from "next/link";
import Image from "next/image";
import { STUDIO_PHASES } from "@/lib/studio-phases";
import { Logo } from "@/components/logo";
import { InstallBanner } from "@/components/install-banner";

export const metadata = {
  title: "Resources — The Becoming Creative",
  description: "Tools, guides, and calculators built for working creatives.",
  openGraph: {
    title: "Resources — The Becoming Creative",
    description: "Tools for working creatives: photographers and graphic designers.",
    url: "https://thebecomingcreative.com/resources",
    siteName: "The Becoming Creative",
    type: "website",
    images: [{ url: "/images/og-the-becoming-creative.jpg", width: 1200, height: 630, alt: "The Becoming Creative: You are not finished becoming." }],
  },
};

export default function ResourcesPage() {
  return (
    <main className="flex flex-col min-h-screen" style={{ backgroundColor: "var(--cream)" }}>
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-6">
        <Link href="/">
          <Logo className="text-[var(--charcoal)]" />
        </Link>
        <Link
          href="/"
          className="text-sm uppercase tracking-widest opacity-50 hover:opacity-100 transition-opacity"
          style={{ fontFamily: "var(--font-body)", color: "var(--charcoal)", letterSpacing: "0.15em" }}
        >
          ← Home
        </Link>
      </nav>

      {/* Header */}
      <section className="pt-40 pb-20 px-8" style={{ backgroundColor: "var(--cream)" }}>
        <div className="max-w-4xl mx-auto">
          <p
            className="text-sm uppercase tracking-widest opacity-40 mb-6"
            style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)" }}
          >
            Resources
          </p>
          <h1
            className="text-5xl md:text-7xl font-light italic leading-tight mb-6"
            style={{ color: "var(--charcoal)", fontFamily: "var(--font-heading)" }}
          >
            Tools for
            <br />
            <span className="not-italic font-normal">working creatives.</span>
          </h1>
          <p
            className="text-base md:text-lg leading-relaxed opacity-60 max-w-xl"
            style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)", fontWeight: 300 }}
          >
            Practical tools built for the business side of being an artist. Know your
            worth, price your work, grow with intention.
          </p>
          <p
            className="text-sm mt-4 opacity-40 max-w-xl"
            style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)", fontWeight: 300 }}
          >
            For photographers and graphic designers, with tools for every kind of creative on the way.
          </p>

          {/* Two paths */}
          <div className="grid sm:grid-cols-2 gap-4 mt-12">
            <a
              href="#photography"
              className="group flex flex-col justify-between gap-10 p-8 min-h-[220px] transition-transform hover:-translate-y-1"
              style={{ backgroundColor: "var(--sand)" }}
            >
              <span className="text-xs uppercase tracking-widest opacity-40" style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)" }}>
                For photographers
              </span>
              <span className="flex flex-col gap-2">
                <span className="text-4xl font-light italic" style={{ color: "var(--charcoal)", fontFamily: "var(--font-heading)" }}>
                  Photography
                </span>
                <span className="text-sm opacity-60" style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)", fontWeight: 300 }}>
                  Price, propose, contract, plan and deliver.
                </span>
              </span>
              <span className="text-xs uppercase tracking-widest" style={{ color: "var(--clay)", fontFamily: "var(--font-body)" }}>
                See the tools <span className="inline-block transition-transform group-hover:translate-y-0.5">↓</span>
              </span>
            </a>
            <a
              href="#graphic-design"
              className="group flex flex-col justify-between gap-10 p-8 min-h-[220px] transition-transform hover:-translate-y-1"
              style={{ backgroundColor: "var(--charcoal)" }}
            >
              <span className="text-xs uppercase tracking-widest opacity-40" style={{ color: "var(--cream)", fontFamily: "var(--font-body)" }}>
                For graphic designers
              </span>
              <span className="flex flex-col gap-2">
                <span className="text-4xl font-light italic" style={{ color: "var(--cream)", fontFamily: "var(--font-heading)" }}>
                  Graphic Design
                </span>
                <span className="text-sm opacity-60" style={{ color: "var(--cream)", fontFamily: "var(--font-body)", fontWeight: 300 }}>
                  See your art on the product and lay out your shop.
                </span>
              </span>
              <span className="text-xs uppercase tracking-widest opacity-80" style={{ color: "var(--cream)", fontFamily: "var(--font-body)" }}>
                See the tools <span className="inline-block transition-transform group-hover:translate-y-0.5">↓</span>
              </span>
            </a>
          </div>
        </div>
      </section>

      {/* Tools */}
      <section id="photography" className="py-24 px-8 scroll-mt-4" style={{ backgroundColor: "var(--sand)" }}>
        <div className="max-w-4xl mx-auto">
          <div className="mb-12 max-w-2xl">
            <span
              className="text-xs uppercase tracking-widest opacity-40 mb-4 block"
              style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)" }}
            >
              For photographers
            </span>
            <h2
              className="text-5xl md:text-6xl font-light italic leading-tight mb-4"
              style={{ color: "var(--charcoal)", fontFamily: "var(--font-heading)" }}
            >
              Photography
            </h2>
            <p
              className="text-base leading-relaxed opacity-60"
              style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)", fontWeight: 300 }}
            >
              Everything for the business behind the camera: pricing, proposals, contracts,
              planning and delivery.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {/* The Studio — the client workflow */}
            <div className="md:col-span-2 flex flex-col gap-8 p-8 md:p-10" style={{ backgroundColor: "var(--charcoal)" }}>
              <div className="max-w-2xl">
                <span
                  className="text-xs uppercase tracking-widest opacity-30 mb-3 block"
                  style={{ color: "var(--cream)", fontFamily: "var(--font-body)" }}
                >
                  Signed in · Free to start
                </span>
                <h2
                  className="text-3xl md:text-4xl font-light italic mb-3"
                  style={{ color: "var(--cream)", fontFamily: "var(--font-heading)" }}
                >
                  The Studio
                </h2>
                <p
                  className="text-sm leading-relaxed opacity-60"
                  style={{ color: "var(--cream)", fontFamily: "var(--font-body)", fontWeight: 300 }}
                >
                  Everything before, during and after the shoot. Price from your real costs, send a proposal
                  your client can say yes to, get it signed, get them ready, plan the day, deliver and get paid,
                  all with your name on it.
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-px" style={{ backgroundColor: "rgba(255,255,255,0.1)" }}>
                {STUDIO_PHASES.map((phase) => (
                  <div key={phase.id} className="flex flex-col gap-1 p-5" style={{ backgroundColor: "var(--charcoal)" }}>
                    <span className="text-xs uppercase tracking-widest opacity-30 mb-2" style={{ color: "var(--cream)", fontFamily: "var(--font-body)" }}>
                      {phase.label}
                    </span>
                    <ul className="flex flex-col gap-3">
                      {phase.tools.map((tool) => (
                        <li key={tool.href}>
                          <Link href={tool.href} className="group flex flex-col gap-0.5">
                            <span className="text-lg font-light italic" style={{ color: "var(--cream)", fontFamily: "var(--font-heading)" }}>
                              {tool.label} <span className="not-italic text-sm opacity-0 group-hover:opacity-60 transition-opacity">→</span>
                            </span>
                            <span className="text-xs leading-relaxed opacity-50" style={{ color: "var(--cream)", fontFamily: "var(--font-body)" }}>
                              {tool.blurb}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href="/studio"
                  className="px-6 py-3 text-sm uppercase tracking-widest whitespace-nowrap transition-opacity hover:opacity-80"
                  style={{
                    backgroundColor: "var(--clay)",
                    color: "var(--cream)",
                    fontFamily: "var(--font-body)",
                    letterSpacing: "0.15em",
                  }}
                >
                  Open the studio →
                </Link>
                <span className="text-xs opacity-40" style={{ color: "var(--cream)", fontFamily: "var(--font-body)" }}>
                  Free to start · <Link href="/studio/upgrade" className="underline hover:opacity-80">Pro</Link> for unlimited, your logo, and the automation
                </span>
              </div>
            </div>

            {/* Gallery Delivery Estimator */}
            <div
              className="flex flex-col gap-6 p-8 border"
              style={{ borderColor: "var(--border)", backgroundColor: "white" }}
            >
              <div>
                <span
                  className="text-xs uppercase tracking-widest opacity-30 mb-3 block"
                  style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)" }}
                >
                  Free Tool
                </span>
                <h2
                  className="text-3xl font-light italic mb-3"
                  style={{ color: "var(--charcoal)", fontFamily: "var(--font-heading)" }}
                >
                  Gallery Delivery
                </h2>
                <p
                  className="text-sm leading-relaxed opacity-50"
                  style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)", fontWeight: 300 }}
                >
                  Find out when you can realistically deliver a gallery
                  based on your editing pace and schedule — and stop
                  overpromising clients.
                </p>
              </div>

              <ul className="flex flex-col gap-2">
                {[
                  "Editing pace presets or custom speed",
                  "Skips weekends automatically",
                  "Recommended promise date with buffer",
                ].map((feature) => (
                  <li
                    key={feature}
                    className="flex items-center gap-2 text-sm opacity-50"
                    style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)" }}
                  >
                    <span style={{ color: "var(--clay)" }}>—</span>
                    {feature}
                  </li>
                ))}
              </ul>

              <div className="flex items-center gap-4 mt-auto">
                <Link
                  href="/resources/delivery"
                  className="px-6 py-3 text-sm uppercase tracking-widest whitespace-nowrap transition-opacity hover:opacity-80"
                  style={{
                    backgroundColor: "var(--charcoal)",
                    color: "var(--cream)",
                    fontFamily: "var(--font-body)",
                    letterSpacing: "0.15em",
                  }}
                >
                  Open tool →
                </Link>
                <span
                  className="text-xs opacity-30"
                  style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)" }}
                >
                  No login needed
                </span>
              </div>
            </div>

            {/* Photographer Planner */}
            <div
              className="flex flex-col gap-6 p-8 border"
              style={{ borderColor: "var(--border)", backgroundColor: "white" }}
            >
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div>
                  <span
                    className="text-xs uppercase tracking-widest opacity-30 mb-3 block"
                    style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)" }}
                  >
                    Photography Tool
                  </span>
                  <h2
                    className="text-3xl font-light italic mb-3"
                    style={{ color: "var(--charcoal)", fontFamily: "var(--font-heading)" }}
                  >
                    Photographer Planner
                  </h2>
                  <p
                    className="text-sm leading-relaxed opacity-50 max-w-lg"
                    style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)", fontWeight: 300 }}
                  >
                    Plan your shoots, track your pipeline, keep editing deadlines, and schedule content, your whole photography week in one place.
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                {[
                  "Shoot day planner with shot lists & timelines",
                  "Booking & revenue pipeline tracker",
                  "Editing & delivery workflow with status tracking",
                  "Content & marketing calendar",
                  "PDF export of your full planner",
                ].map((feature) => (
                  <li
                    key={feature}
                    className="flex items-center gap-2 text-sm opacity-50 list-none"
                    style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)" }}
                  >
                    <span style={{ color: "var(--clay)" }}>—</span>
                    {feature}
                  </li>
                ))}
              </div>

              <div className="flex items-center gap-4 mt-auto">
                <Link
                  href="/studio/planner"
                  className="px-6 py-3 text-sm uppercase tracking-widest whitespace-nowrap transition-opacity hover:opacity-80"
                  style={{
                    backgroundColor: "var(--charcoal)",
                    color: "var(--cream)",
                    fontFamily: "var(--font-body)",
                    letterSpacing: "0.15em",
                  }}
                >
                  Open Planner →
                </Link>
                <span
                  className="text-xs opacity-30"
                  style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)" }}
                >
                  Free to start · Pro for all sections
                </span>
              </div>
            </div>

            {/* More coming */}
            <div
              className="md:col-span-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-8 border"
              style={{ borderColor: "var(--border)", borderStyle: "dashed", backgroundColor: "transparent" }}
            >
              <div>
                <span
                  className="text-xs uppercase tracking-widest opacity-30 mb-2 block"
                  style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)" }}
                >
                  Coming soon
                </span>
                <p
                  className="text-base font-light italic"
                  style={{ color: "var(--charcoal)", fontFamily: "var(--font-heading)" }}
                >
                  More tools on the way.
                </p>
                <p
                  className="text-sm opacity-40 mt-1"
                  style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)", fontWeight: 300 }}
                >
                  Client guides, tax estimators, and tools for every kind of creative.
                </p>
              </div>
              <Link
                href="/#join"
                className="text-xs uppercase tracking-widest opacity-50 hover:opacity-100 transition-opacity shrink-0"
                style={{ color: "var(--clay)", fontFamily: "var(--font-body)" }}
              >
                Join the waitlist →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Graphic design */}
      <section id="graphic-design" className="py-24 px-8 scroll-mt-4" style={{ backgroundColor: "var(--charcoal)" }}>
        <div className="max-w-4xl mx-auto">
          <div className="mb-12 max-w-2xl">
            <span
              className="text-xs uppercase tracking-widest opacity-40 mb-4 block"
              style={{ color: "var(--cream)", fontFamily: "var(--font-body)" }}
            >
              For graphic designers
            </span>
            <h2
              className="text-5xl md:text-6xl font-light italic leading-tight mb-4"
              style={{ color: "var(--cream)", fontFamily: "var(--font-heading)" }}
            >
              Graphic Design
            </h2>
            <p
              className="text-base leading-relaxed opacity-60"
              style={{ color: "var(--cream)", fontFamily: "var(--font-body)", fontWeight: 300 }}
            >
              For the designers and illustrators turning their art into things people wear and carry.
              See it on the product first, then put it in your shop with confidence.
            </p>
          </div>

          {/* Mockup Studio */}
          <div className="flex flex-col overflow-hidden" style={{ backgroundColor: "white" }}>
            <Link href="/resources/mockups" className="block" style={{ backgroundColor: "#e9e7e3" }}>
              <Image
                src="/images/mockup-studio-preview.jpg"
                alt="A black tee, a sage hoodie and a navy tote, each printed with the same sunset design in the Mockup Studio"
                width={1500}
                height={619}
                className="w-full h-auto block"
                sizes="(min-width: 896px) 896px, 100vw"
              />
            </Link>
            <div className="grid md:grid-cols-2 gap-8 p-8 md:p-10">
              <div className="flex flex-col gap-6">
                <div>
                  <span
                    className="text-xs uppercase tracking-widest opacity-30 mb-3 block"
                    style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)" }}
                  >
                    Free Tool
                  </span>
                  <h3
                    className="text-3xl md:text-4xl font-light italic mb-3"
                    style={{ color: "var(--charcoal)", fontFamily: "var(--font-heading)" }}
                  >
                    Mockup Studio
                  </h3>
                  <p
                    className="text-sm leading-relaxed opacity-50"
                    style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)", fontWeight: 300 }}
                  >
                    Drop in a design from Procreate, Fresco or Illustrator and see it on the real thing.
                    Pick the blank and the color, place your art, and lay out the whole listing before
                    it ever goes up in your shop.
                  </p>
                </div>
                <div className="flex items-center gap-4 mt-auto">
                  <Link
                    href="/resources/mockups"
                    className="px-6 py-3 text-sm uppercase tracking-widest whitespace-nowrap transition-opacity hover:opacity-80"
                    style={{
                      backgroundColor: "var(--clay)",
                      color: "var(--cream)",
                      fontFamily: "var(--font-body)",
                      letterSpacing: "0.15em",
                    }}
                  >
                    Open tool →
                  </Link>
                  <span
                    className="text-xs opacity-30"
                    style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)" }}
                  >
                    No login needed
                  </span>
                </div>
              </div>
              <ul className="flex flex-col gap-2 md:pt-8">
                {[
                  "Tees, long sleeves, hoodies, tanks, totes, backpacks, socks, boxers",
                  "16 blank colors, front and back, with a flip to see both",
                  "Drag to place, resize, tilt, and move the print area",
                  "Use your own blank photos for real product shots",
                  "Listing and shop preview side by side",
                  "Export product images ready for your shop",
                ].map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2 text-sm opacity-50"
                    style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)" }}
                  >
                    <span style={{ color: "var(--clay)" }}>—</span>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* More coming */}
          <div
            className="mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-8 border"
            style={{ borderColor: "rgba(255,255,255,0.2)", borderStyle: "dashed" }}
          >
            <div>
              <span
                className="text-xs uppercase tracking-widest opacity-40 mb-2 block"
                style={{ color: "var(--cream)", fontFamily: "var(--font-body)" }}
              >
                Coming soon
              </span>
              <p
                className="text-base font-light italic"
                style={{ color: "var(--cream)", fontFamily: "var(--font-heading)" }}
              >
                More tools for designers on the way.
              </p>
            </div>
            <Link
              href="/#join"
              className="text-xs uppercase tracking-widest opacity-60 hover:opacity-100 transition-opacity shrink-0"
              style={{ color: "var(--cream)", fontFamily: "var(--font-body)" }}
            >
              Join the waitlist →
            </Link>
          </div>
        </div>
      </section>

      <InstallBanner />

      {/* Footer */}
      <footer
        className="py-12 px-8 flex flex-col sm:flex-row items-center justify-between gap-6 mt-auto"
        style={{ backgroundColor: "var(--charcoal)" }}
      >
        <Logo className="text-[var(--cream)] opacity-60" />
        <p
          className="text-xs opacity-30"
          style={{ color: "var(--cream)", fontFamily: "var(--font-body)" }}
        >
          © {new Date().getFullYear()} The Becoming Creative. All rights reserved.
        </p>
      </footer>
    </main>
  );
}
