import Link from "next/link";
import { Logo } from "@/components/logo";

export const metadata = {
  title: "Mockup Studio — The Becoming Creative",
  description:
    "See your designs on tees, hoodies, totes, socks and more. Pick the blank and color, place your art, and lay out the listing before it goes up in your shop.",
  openGraph: {
    title: "Mockup Studio — The Becoming Creative",
    description: "See your designs on tees, hoodies, totes, socks and more, then lay out the listing for your shop.",
    url: "https://thebecomingcreative.com/resources/mockups",
    siteName: "The Becoming Creative",
    type: "website",
    images: [{ url: "/images/mockup-studio-preview.jpg", width: 1500, height: 619, alt: "A tee, hoodie and tote printed with the same design in the Mockup Studio" }],
  },
};

// The tool itself is a self-contained page in /public/tools so it can run fully in the browser:
// designs and blank photos never leave the visitor's device.
export default function MockupsPage() {
  return (
    <main className="flex flex-col" style={{ backgroundColor: "var(--cream)", height: "100svh" }}>
      <nav
        className="flex items-center justify-between px-6 md:px-8 py-4 shrink-0 border-b"
        style={{ borderColor: "var(--border)" }}
      >
        <Link href="/">
          <Logo className="text-[var(--charcoal)]" />
        </Link>
        <Link
          href="/resources"
          className="text-sm uppercase tracking-widest opacity-50 hover:opacity-100 transition-opacity"
          style={{ fontFamily: "var(--font-body)", color: "var(--charcoal)", letterSpacing: "0.15em" }}
        >
          ← Resources
        </Link>
      </nav>
      <iframe
        src="/tools/mockup-studio.html"
        title="Mockup Studio"
        className="w-full grow border-0 block"
        style={{ minHeight: 0 }}
      />
    </main>
  );
}
