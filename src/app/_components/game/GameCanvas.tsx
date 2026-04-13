"use client";

import { useEffect, useRef } from "react";

type GameCanvasProps = {
  width: number;
  height: number;
  /** Animate scan line + LED in the desk gadget */
  scanActive: boolean;
  /** Draw the URL scan desk strip (playing mode) */
  showDeskGadget: boolean;
  className?: string;
};

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(x, y, w, h, rr);
  } else {
    ctx.rect(x, y, w, h);
  }
}

function drawFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  showGadget: boolean,
  scanActive: boolean,
) {
  const lg = ctx.createLinearGradient(0, 0, w * 0.55, h);
  lg.addColorStop(0, "rgb(28, 12, 48)");
  lg.addColorStop(0.45, "rgb(12, 6, 22)");
  lg.addColorStop(1, "rgb(8, 4, 14)");
  ctx.fillStyle = lg;
  ctx.fillRect(0, 0, w, h);

  const rg = ctx.createRadialGradient(
    w * 0.5,
    0,
    0,
    w * 0.5,
    h * 0.15,
    w * 0.65,
  );
  rg.addColorStop(0, "rgba(139, 92, 246, 0.14)");
  rg.addColorStop(1, "transparent");
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.globalAlpha = 0.14;
  for (let y = 0; y < h; y += 3) {
    ctx.fillStyle = "rgb(0,0,0)";
    ctx.fillRect(0, y + 2, w, 1);
  }
  ctx.restore();

  const vg = ctx.createRadialGradient(
    w * 0.5,
    h * 0.5,
    h * 0.18,
    w * 0.5,
    h * 0.5,
    h * 0.85,
  );
  vg.addColorStop(0, "transparent");
  vg.addColorStop(1, "rgba(0,0,0,0.5)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);

  if (showGadget) {
    const gh = 118;
    const gy = h - gh - 10;
    const gx = 8;
    const gw = w - 16;

    ctx.fillStyle = "rgba(15,5, 24, 0.9)";
    drawRoundedRect(ctx, gx, gy, gw, gh, 8);
    ctx.fill();
    ctx.strokeStyle = "rgba(196, 181, 253, 0.35)";
    ctx.lineWidth = 1;
    drawRoundedRect(ctx, gx, gy, gw, gh, 8);
    ctx.stroke();

    ctx.font = "bold 14px IBM Plex Mono, Menlo, monospace";
    ctx.fillStyle = "rgba(216, 180, 254, 0.92)";
    ctx.fillText("URL SCAN / DESK UNIT", gx + 12, gy + 22);

    const ly = scanActive
      ? gy + gh * 0.35 + Math.sin(t * 2.4) * (gh * 0.12)
      : gy + gh * 0.35;
    ctx.strokeStyle = "rgba(167, 139, 250, 0.88)";
    ctx.lineWidth = 2;
    ctx.shadowColor = "rgba(167, 139, 250, 0.45)";
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.moveTo(gx + 8, ly);
    ctx.lineTo(gx + gw - 8, ly);
    ctx.stroke();
    ctx.shadowBlur = 0;

    const pulse = scanActive ? 0.55 + 0.45 * Math.sin(t * 5) : 0.65;
    ctx.globalAlpha = 0.5 + 0.5 * pulse * (scanActive ? 1 : 0.55);
    ctx.fillStyle = scanActive ? "rgb(74, 222, 128)" : "rgb(100, 116, 139)";
        ctx.beginPath();
        ctx.arc(gx + gw - 22, gy + 20, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.font = "bold 12px IBM Plex Mono, Menlo, monospace";
    ctx.fillStyle = "rgba(148, 163, 184, 0.95)";
    ctx.fillText(
      scanActive ? "MONITORING" : "STANDBY",
      gx + 12,
      gy + gh - 12,
    );
  }
}

/**
 * Full-viewport CRT surface (background + scanlines + optional desk gadget).
 * HTML UI is stacked above this layer.
 */
export function GameCanvas({
  width,
  height,
  scanActive,
  showDeskGadget,
  className = "",
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scanActiveRef = useRef(scanActive);
  const showDeskGadgetRef = useRef(showDeskGadget);
  scanActiveRef.current = scanActive;
  showDeskGadgetRef.current = showDeskGadget;

  const tRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || width < 8 || height < 8) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const dpr = Math.min(
      typeof window !== "undefined" ? window.devicePixelRatio ?? 1 : 1,
      2,
    );
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(48, now - last);
      last = now;
      tRef.current += dt * 0.001;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawFrame(
        ctx,
        width,
        height,
        tRef.current,
        showDeskGadgetRef.current,
        scanActiveRef.current,
      );
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [width, height]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden
    />
  );
}
