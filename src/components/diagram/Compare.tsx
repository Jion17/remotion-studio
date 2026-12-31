import React from "react";
import type { DiagramProps } from "@/components/diagram/types";
import { pop } from "@/components/diagram/timing";

/** Perbandingan A vs B: dua kartu masuk dari sisi berlawanan, lalu lencana "VS" membal. Item ke-3+ diabaikan. */
export const Compare: React.FC<DiagramProps> = ({ items, times, frame, fps, unit, vertical }) => {
  const [a, b] = items;
  if (!a || !b) return null;
  const vs = pop(frame, fps, Math.max(times[0], times[1]) + 0.1);
  const card = (it: typeof a, i: number, color: string) => {
    const p = pop(frame, fps, times[i]);
    const dir = i === 0 ? -1 : 1;
    const shift = (1 - Math.min(1, p)) * 160 * dir;
    return (
      <div
        style={{
          flex: 1, textAlign: "center", padding: `${28 * unit}px ${20 * unit}px`, borderRadius: 38 * unit,
          background: color, color: "#fff", boxShadow: "0 16px 36px rgba(0,0,0,0.3)",
          transform: vertical ? `translateX(${shift}px) scale(${Math.max(0.01, p)})` : `translateY(${shift * 0.5}px) scale(${Math.max(0.01, p)})`,
          opacity: Math.min(1, p * 2),
        }}
      >
        <div style={{ fontSize: 120 * unit, lineHeight: 1 }}>{it.icon ?? (i === 0 ? "🅰️" : "🅱️")}</div>
        <div style={{ fontSize: 50 * unit, fontWeight: 700, marginTop: 10 * unit, lineHeight: 1.1 }}>{it.label}</div>
        {it.value !== undefined && <div style={{ fontSize: 70 * unit, fontWeight: 700 }}>{it.value}</div>}
      </div>
    );
  };
  return (
    <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 16 * unit, width: "100%", position: "relative" }}>
      {card(a, 0, "var(--brand-primary)")}
      <div
        style={{
          position: "absolute", left: "50%", top: "50%", width: 110 * unit, height: 110 * unit, marginLeft: -55 * unit, marginTop: -55 * unit,
          borderRadius: "50%", background: "var(--brand-accent)", color: "var(--brand-background)", display: "grid", placeItems: "center",
          fontSize: 48 * unit, fontWeight: 700, border: "6px solid #fff", zIndex: 2, transform: `scale(${vs}) rotate(${(1 - Math.min(1, vs)) * -90}deg)`,
        }}
      >
        VS
      </div>
      {card(b, 1, "var(--brand-secondary)")}
    </div>
  );
};
