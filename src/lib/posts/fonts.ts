import localFont from "next/font/local";
import type { TypeId } from "./types";

// Faces the Post Maker draws with. Slides are painted on a canvas, so these are referenced
// by family name (next/font's generated one) rather than by CSS class.
// Self-hosted from src/fonts (see layout.tsx) so builds don't download from Google Fonts.
const cormorant = localFont({
  src: [
    { path: "../../fonts/cormorant-garamond-latin-wght-normal.woff2", weight: "300 700", style: "normal" },
    { path: "../../fonts/cormorant-garamond-latin-wght-italic.woff2", weight: "300 700", style: "italic" },
  ],
  display: "swap",
});
const playfair = localFont({
  src: [
    { path: "../../fonts/playfair-display-latin-wght-normal.woff2", weight: "400 900", style: "normal" },
    { path: "../../fonts/playfair-display-latin-wght-italic.woff2", weight: "400 900", style: "italic" },
  ],
  display: "swap",
});
const grotesk = localFont({ src: "../../fonts/space-grotesk-latin-wght-normal.woff2", weight: "300 700", display: "swap" });
const inter = localFont({ src: "../../fonts/inter-latin-wght-normal.woff2", weight: "100 900", display: "swap" });
const dmSans = localFont({ src: "../../fonts/dm-sans-latin-wght-normal.woff2", weight: "100 1000", display: "swap" });

export interface TypeFaces {
  display: string;
  displayWeight: number;
  text: string;
  textWeight: number;
}

export const TYPE_FACES: Record<TypeId, TypeFaces> = {
  classic: { display: cormorant.style.fontFamily, displayWeight: 500, text: inter.style.fontFamily, textWeight: 300 },
  editorial: { display: playfair.style.fontFamily, displayWeight: 400, text: dmSans.style.fontFamily, textWeight: 300 },
  modern: { display: grotesk.style.fontFamily, displayWeight: 300, text: dmSans.style.fontFamily, textWeight: 300 },
};

// Canvas can't wait for a web font on its own: load every face a type pair uses first.
export async function loadFaces(id: TypeId) {
  const f = TYPE_FACES[id];
  const specs = [
    `${f.displayWeight} 40px ${f.display}`,
    `italic ${f.displayWeight} 40px ${f.display}`,
    `${f.textWeight} 20px ${f.text}`,
    `400 20px ${f.text}`,
  ];
  await Promise.all(specs.map((s) => document.fonts.load(s).catch(() => [])));
}
