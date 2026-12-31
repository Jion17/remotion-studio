import React from "react";
import { interpolate } from "remotion";
import type { DiagramProps } from "@/components/diagram/types";
import { pop } from "@/components/diagram/timing";
import { Counter } from "@/components/SceneElements";

/** Grafik batang: tiap batang tumbuh dengan spring, angka berhitung naik. Batang tertinggi disorot. */
export const Bars: React.FC<DiagramProps> = ({ items, times, frame, fps, unit }) => {
  const max = Math.max(1, ...items.map((i) => i.value ?? 0));
  const H = 380 * unit;
  const topIdx = items.reduce((m, it, i) => ((it.value ?? 0) > (items[m].value ?? 0) ? i : m), 0);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 26 * unit, height: H + 150 * unit }}>
      {items.map((it, i) => {
        const p = pop(frame, fps, times[i], false);
        const h = Math.max(8, ((it.value ?? 0) / max) * H) * Math.min(1.04, p);
        const count = interpolate(frame / fps, [times[i], times[i] + 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const hot = i === topIdx;
        return (
          <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 170 * unit }}>
            <Counter from={0} to={it.value ?? 0} progress={count} style={{ fontSize: 52 * unit, fontWeight: 700, color: "var(--brand-text)", opacity: Math.min(1, p * 2) }} />
            <div
              style={{
                width: "100%", height: h, borderRadius: `${22 * unit}px ${22 * unit}px 8px 8px`,
                background: hot ? "linear-gradient(var(--brand-accent), var(--brand-primary))" : "linear-gradient(var(--brand-secondary), var(--brand-primary))",
                boxShadow: hot ? "0 0 36px var(--brand-accent)" : "0 10px 24px rgba(0,0,0,0.3)", display: "grid", placeItems: "start center", paddingTop: 10 * unit,
                fontSize: 64 * unit,
              }}
            >
              {it.icon}
            </div>
            <div style={{ fontSize: 38 * unit, fontWeight: 500, marginTop: 10 * unit, textAlign: "center", lineHeight: 1.1, opacity: Math.min(1, p * 2) }}>{it.label}</div>
          </div>
        );
      })}
    </div>
  );
};
