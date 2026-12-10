"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { dims, paintSlide, type Assets } from "@/lib/posts/render";
import type { Post } from "@/lib/posts/types";

interface Props {
  post: Post;
  index: number;
  width: number;
  assets: () => Assets;
  version: number;
  selectedFrame?: number | null;
  thirds?: boolean;
  gridCrop?: boolean;
  emptyHint?: boolean;
  className?: string;
  style?: React.CSSProperties;
  canvasRef?: React.RefObject<HTMLCanvasElement | null>;
  onPointerDown?: (e: PointerEvent<HTMLCanvasElement>) => void;
  onPointerMove?: (e: PointerEvent<HTMLCanvasElement>) => void;
  onPointerUp?: (e: PointerEvent<HTMLCanvasElement>) => void;
  onDragOver?: (e: React.DragEvent<HTMLCanvasElement>) => void;
  onDrop?: (e: React.DragEvent<HTMLCanvasElement>) => void;
}

// One slide, painted at whatever size it's shown (sharp on retina screens).
export function SlideCanvas({
  post, index, width, assets, version, selectedFrame = null, thirds = false, gridCrop = false, emptyHint = false,
  className, style, canvasRef, ...handlers
}: Props) {
  const own = useRef<HTMLCanvasElement>(null);
  const ref = canvasRef ?? own;
  const { W, H } = dims(post);
  const height = (width * H) / W;

  useEffect(() => {
    const c = ref.current;
    if (!c || width <= 0) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.round(width * dpr);
    c.height = Math.round(height * dpr);
    const ctx = c.getContext("2d");
    if (!ctx) return;
    paintSlide(ctx, post, index, assets(), { scale: c.width / W, selectedFrame, thirds, gridCrop, emptyHint });
  }, [ref, post, index, width, height, W, assets, version, selectedFrame, thirds, gridCrop, emptyHint]);

  return <canvas ref={ref} className={className} style={{ width, height, display: "block", ...style }} {...handlers} />;
}
