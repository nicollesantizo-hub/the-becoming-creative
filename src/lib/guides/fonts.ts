import localFont from "next/font/local";

// Display face for the serif guide palettes. The sans palettes use the site's Space Grotesk.
// Self-hosted from src/fonts so builds don't download from Google Fonts.
export const guideSerif = localFont({
  variable: "--font-guide-serif",
  src: [
    { path: "../../fonts/cormorant-garamond-latin-wght-normal.woff2", weight: "300 700", style: "normal" },
    { path: "../../fonts/cormorant-garamond-latin-wght-italic.woff2", weight: "300 700", style: "italic" },
  ],
  display: "swap",
});
