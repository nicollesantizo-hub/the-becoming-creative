import { Cormorant_Garamond } from "next/font/google";

// Display face for the serif guide palettes. The sans palettes use the site's Space Grotesk.
export const guideSerif = Cormorant_Garamond({
  variable: "--font-guide-serif",
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});
