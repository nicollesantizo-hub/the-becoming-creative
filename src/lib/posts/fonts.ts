import { Cormorant_Garamond, DM_Sans, Inter, Playfair_Display, Space_Grotesk } from "next/font/google";
import type { TypeId } from "./types";

// Faces the Post Maker draws with. Slides are painted on a canvas, so these are referenced
// by family name (next/font's generated one) rather than by CSS class.
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500"], style: ["normal", "italic"], display: "swap" });
const playfair = Playfair_Display({ subsets: ["latin"], weight: ["400"], style: ["normal", "italic"], display: "swap" });
const grotesk = Space_Grotesk({ subsets: ["latin"], weight: ["300", "400"], display: "swap" });
const inter = Inter({ subsets: ["latin"], weight: ["300", "400"], display: "swap" });
const dmSans = DM_Sans({ subsets: ["latin"], weight: ["300", "400"], display: "swap" });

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
