import type { Palette, SceneId } from "@/lib/guides/types";

// Small flat illustrations for each kind of setting. Colors come from the guide's palette.
export function SceneArt({ scene, palette }: { scene: SceneId; palette: Palette }) {
  const c = palette.scene;
  const common = { viewBox: "0 0 200 120", "aria-hidden": true as const, className: "block w-full h-auto aspect-[5/3]" };

  switch (scene) {
    case "beach":
      return (
        <svg {...common}>
          <rect width="200" height="120" fill={c.sky} />
          <circle cx="150" cy="58" r="16" fill={c.sun} />
          <path d="M0 66h200v54H0z" fill={c.sea} />
          <path d="M28 66l6-28 8 4 4 24z" fill={c.peak} />
          <path d="M50 66l3-14 5 2 2 12z" fill={c.peak} />
          <path d="M0 92c40-8 80 6 120-2s60-6 80-2v32H0z" fill={c.sand} />
          <path d="M0 88c30-5 60 3 90-1" stroke={c.snow} strokeWidth="2" fill="none" opacity=".7" />
        </svg>
      );
    case "forest":
      return (
        <svg {...common}>
          <rect width="200" height="120" fill={c.sky} />
          <path d="M0 120V96h200v24z" fill={c.pine2} />
          <path d="M92 70l6 50M108 70l-6 50" stroke={c.sun} strokeWidth="10" opacity=".35" />
          <path d="M22 100l16-70 16 70z" fill={c.pine} />
          <path d="M58 104l12-52 12 52z" fill={c.pine2} />
          <path d="M120 104l14-62 14 62z" fill={c.pine} />
          <path d="M156 100l18-78 18 78z" fill={c.pine} />
        </svg>
      );
    case "lake":
      return (
        <svg {...common}>
          <rect width="200" height="120" fill={c.sky} />
          <path d="M0 70l40-26 30 16 40-30 50 34 40-14v20H0z" fill={c.pine2} />
          <path d="M0 70h200v50H0z" fill={c.lake} />
          <path d="M30 86h50M110 98h60M60 108h40" stroke={c.snow} strokeWidth="2" opacity=".6" />
        </svg>
      );
    case "mountains":
      return (
        <svg {...common}>
          <rect width="200" height="120" fill={c.sky} />
          <path d="M10 100l60-74 34 42 26-22 60 54z" fill={c.peak} />
          <path d="M70 26l-14 17 8-2 6 6 6-6 8 4z" fill={c.snow} />
          <path d="M0 120V96c50-10 120-6 200 0v24z" fill={c.pine2} />
        </svg>
      );
    case "garden":
      return (
        <svg {...common}>
          <rect width="200" height="120" fill={c.sky} />
          <path d="M0 120V84h200v36z" fill={c.pine2} />
          <circle cx="50" cy="66" r="24" fill={c.pine} />
          <circle cx="150" cy="62" r="28" fill={c.pine} />
          <path d="M70 92q30-40 60 0" stroke={palette.accent} strokeWidth="5" fill="none" />
          <circle cx="80" cy="98" r="4" fill={c.sun} />
          <circle cx="96" cy="102" r="4" fill={c.sun} />
          <circle cx="112" cy="99" r="4" fill={c.sun} />
        </svg>
      );
    case "city":
      return (
        <svg {...common}>
          <rect width="200" height="120" fill={c.sky} />
          <circle cx="40" cy="40" r="12" fill={c.sun} />
          <path d="M60 120V60h20v60zM88 120V40h24v80zM120 120V70h18v50zM146 120V52h22v68z" fill={c.peak} />
          <path d="M0 108h200" stroke={palette.accent} strokeWidth="2" />
        </svg>
      );
    case "meadow":
      return (
        <svg {...common}>
          <rect width="200" height="120" fill={c.sky} />
          <circle cx="140" cy="50" r="18" fill={c.sun} />
          <path d="M0 80c50-14 120-14 200-4v44H0z" fill={c.pine2} />
          <path d="M0 98c60-10 130-8 200 0v22H0z" fill={c.sand} />
          <path d="M30 100v-10M44 104v-12M70 101v-9M120 103v-11M150 100v-10M170 104v-12" stroke={c.pine} strokeWidth="2" />
        </svg>
      );
    case "home":
    default:
      return (
        <svg {...common}>
          <rect width="200" height="120" fill={c.sky} />
          <path d="M0 120V96h200v24z" fill={c.sand} />
          <path d="M60 96V60l40-28 40 28v36z" fill={c.peak} />
          <path d="M88 96V72h24v24z" fill={c.sun} />
          <path d="M70 66h12v12H70zM118 66h12v12h-12z" fill={c.snow} />
          <circle cx="30" cy="82" r="14" fill={c.pine2} />
          <circle cx="172" cy="80" r="16" fill={c.pine} />
        </svg>
      );
  }
}
