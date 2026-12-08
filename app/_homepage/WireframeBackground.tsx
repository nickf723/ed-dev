"use client";

import { useEffect, useRef } from "react";

const count = 120;
const turn = Math.PI * (3 - Math.sqrt(5));
const points = Array.from({ length: count }, (_, i) => {
  const y = 1 - 2 * i / (count - 1);
  const r = Math.sqrt(1 - y * y);
  return { x: Math.cos(turn * i) * r, y, z: Math.sin(turn * i) * r };
});
const edges: [number, number][] = [];
for (let i = 0; i < count; i++) {
  for (let j = i + 1; j < count; j++) {
    const a = points[i], b = points[j];
    if ((a.x-b.x)**2 + (a.y-b.y)**2 + (a.z-b.z)**2 < .19) edges.push([i,j]);
  }
}

export default function WireframeBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0, height = 0, frame = 0, previous = 0, time = 0;

    function draw() {
      const c = ctx!;
      c.clearRect(0, 0, width, height);
      const narrow = width < 760;
      const radius = Math.min(width * (narrow ? .60 : .30), height * .55);
      const cx = width * (narrow ? .89 : .79), cy = height * (narrow ? .73 : .72);
      const ax = .32 + time * .000055, ay = .65 + time * .00016;
      const sinX = Math.sin(ax), cosX = Math.cos(ax), sinY = Math.sin(ay), cosY = Math.cos(ay);
      const projected = points.map(({ x, y, z }) => {
        const rx = x * cosY - z * sinY, rz = z * cosY + x * sinY;
        const depth = y * sinX + rz * cosX;
        const scale = radius / (1 + .29 * depth);
        return { x: cx + rx * scale, y: cy + (y * cosX - rz * sinX) * scale, depth };
      });
      for (const front of [false, true]) {
        c.beginPath();
        for (const [i,j] of edges) {
          const a = projected[i], b = projected[j];
          if ((a.depth + b.depth < 0) !== front) continue;
          c.moveTo(a.x, a.y); c.lineTo(b.x, b.y);
        }
        c.lineWidth = front ? 1 : .65;
        c.strokeStyle = front ? "rgba(115,203,246,.24)" : "rgba(115,168,218,.09)";
        c.stroke();
      }
      c.fillStyle = "rgba(177,224,255,.30)";
      c.beginPath();
      for (const p of projected) {
        if (p.depth > .15) continue;
        c.moveTo(p.x + 1.2, p.y);
        c.arc(p.x, p.y, 1.2, 0, Math.PI * 2);
      }
      c.fill();
    }
    function animate(timestamp: number) {
      if (previous) time += Math.min(timestamp - previous, 40);
      previous = timestamp;
      draw();
      frame = requestAnimationFrame(animate);
    }
    function setMotion() {
      cancelAnimationFrame(frame);
      previous = 0;
      if (!reduced.matches && !document.hidden) frame = requestAnimationFrame(animate);
      else draw();
    }
    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      width = canvas!.clientWidth;
      height = canvas!.clientHeight;
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    setMotion();
    reduced.addEventListener("change", setMotion);
    document.addEventListener("visibilitychange", setMotion);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", setMotion);
      document.removeEventListener("visibilitychange", setMotion);
      cancelAnimationFrame(frame);
    };
  }, []);
  return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0 h-full w-full" aria-hidden="true" data-atlas-mesh />;
}
