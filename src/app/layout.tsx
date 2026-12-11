import type { Metadata } from "next";
import localFont from "next/font/local";
import { Analytics } from "@/components/analytics";
import { LastSeenTracker } from "@/components/last-seen-tracker";
import "./globals.css";

// Fonts live in src/fonts (variable woff2, latin, SIL Open Font License) so builds never
// depend on downloading from Google Fonts.
const heading = localFont({
  src: "../fonts/space-grotesk-latin-wght-normal.woff2",
  variable: "--font-heading",
  weight: "300 700",
  display: "swap",
});

const accent = localFont({
  src: "../fonts/caveat-latin-wght-normal.woff2",
  variable: "--font-accent",
  weight: "400 700",
  display: "swap",
});

const body = localFont({
  src: "../fonts/dm-sans-latin-wght-normal.woff2",
  variable: "--font-body",
  weight: "100 1000",
  display: "swap",
});

export const metadata: Metadata = {
  title: "The Becoming Creative",
  description: "For creatives figuring it out — resources, tools, and a space to find your rhythm, your worth, and each other.",
  metadataBase: new URL("https://thebecomingcreative.com"),
  verification: {
    google: "ipXzhrssHE3e2FmWE9f4gVapf8pPYn2x_acNJyXdLpk",
  },
  openGraph: {
    title: "The Becoming Creative",
    description: "For creatives figuring it out — resources, tools, and a space to find your rhythm, your worth, and each other.",
    url: "https://thebecomingcreative.com",
    siteName: "The Becoming Creative",
    type: "website",
    images: [{ url: "/images/og-the-becoming-creative.jpg", width: 1200, height: 630, alt: "The Becoming Creative: You are not finished becoming." }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/images/og-the-becoming-creative.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${heading.variable} ${accent.variable} ${body.variable} h-full`} style={{ colorScheme: "light" }}>
      <body className="min-h-full flex flex-col">
        {children}
        <LastSeenTracker />
        <Analytics />
      </body>
    </html>
  );
}
