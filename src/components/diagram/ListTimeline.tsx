import React from "react";
import type { DiagramProps } from "@/components/diagram/types";
import { pop } from "@/components/diagram/timing";

/** Daftar poin: tiap baris meluncur masuk dan centang tergambar saat disebut. */
export const ListView: React.FC<DiagramProps> = ({ items, times, frame, fps, unit }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 18 * unit, width: "100%" }}>
    {items.map((it, i) => {
      const p = pop(frame, fps, times[i], false);
      const tick = pop(frame, fps, times[i] + 0.15);
      return (
        <div
          key={i}
          style={{
            display: "flex", alignItems: "center", gap: 22 * unit, padding: `${16 * unit}px ${26 * unit}px`, borderRadius: 30 * unit,
            background: "rgba(255,255,255,0.15)", border: "3px solid rgba(255,255,255,0.25)", borderLeft: `${14 * unit}px solid var(--brand-accent)`,
            transform: `translateX(${(1 - Math.min(1, p)) * -260}px)`, opacity: Math.min(1, p * 2),
          }}
        >
          <div style={{ width: 70 * unit, height: 70 * unit, borderRadius: "50%", background: "var(--brand-accent)", color: "var(--brand-background)", display: "grid", placeItems: "center", fontSize: 40 * unit, fontWeight: 700, transform: `scale(${tick})`, flexShrink: 0 }}>
            {it.icon ?? "✓"}
          </div>
          <div style={{ fontSize: 48 * unit, fontWeight: 700, lineHeight: 1.15 }}>{it.label}</div>
        </div>
      );
    })}
  </div>
);

/** Timeline: garis tumbuh dan titik-titik muncul berurutan; label bergantian atas/bawah (landscape) atau kanan (portrait). */
export const TimelineView: React.FC<DiagramProps> = ({ items, times, frame, fps, unit, vertical }) => {
  const last = items.length - 1;
  const grow = last >= 0 ? Math.min(1, pop(frame, fps, times[last], false)) : 0;
  const lineProgress = (() => {
    const t = frame / fps;
    if (t <= times[0]) return 0;
    if (t >= times[last]) return 1;
    for (let i = 0; i < last; i++) if (t < times[i + 1]) return (i + (t - times[i]) / (times[i + 1] - times[i])) / last;
    return grow;
  })();
  return (
    <div style={{ position: "relative", display: "flex", flexDirection: vertical ? "column" : "row", gap: vertical ? 34 * unit : 60 * unit, padding: 30 * unit }}>
      <div
        style={{
          position: "absolute", background: "var(--brand-accent)", borderRadius: 8,
          ...(vertical
            ? { left: 30 * unit + 36 * unit - 5, top: 50 * unit, width: 10, height: `calc(${lineProgress * 100}% - ${100 * unit}px)` }
            : { top: 30 * unit + 36 * unit - 5, left: 60 * unit, height: 10, width: `calc(${lineProgress * 100}% - ${120 * unit}px)` }),
        }}
      />
      {items.map((it, i) => {
        const p = pop(frame, fps, times[i]);
        return (
          <div key={i} style={{ display: "flex", flexDirection: vertical ? "row" : "column", alignItems: "center", gap: 22 * unit, opacity: Math.min(1, p * 2) }}>
            <div style={{ width: 72 * unit, height: 72 * unit, borderRadius: "50%", background: "var(--brand-primary)", border: "6px solid var(--brand-accent)", display: "grid", placeItems: "center", fontSize: 38 * unit, transform: `scale(${Math.max(0.01, p)})`, zIndex: 1, flexShrink: 0 }}>
              {it.icon ?? i + 1}
            </div>
            <div style={{ fontSize: 44 * unit, fontWeight: 700, lineHeight: 1.1, textAlign: vertical ? "left" : "center", maxWidth: vertical ? undefined : 260 * unit }}>{it.label}</div>
          </div>
        );
      })}
    </div>
  );
};
