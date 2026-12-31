import React from "react";
import type { DiagramProps } from "@/components/diagram/types";
import { pop } from "@/components/diagram/timing";

/** Langkah berurutan; panah tergambar, tiap langkah muncul saat disebut. Vertikal (portrait) / horizontal (landscape). */
export const Flow: React.FC<DiagramProps> = ({ items, times, frame, fps, unit, vertical }) => {
  const size = (items.length > 3 ? 120 : 150) * unit;
  return (
    <div style={{ display: "flex", flexDirection: vertical ? "column" : "row", alignItems: "center", justifyContent: "center", gap: 10 * unit }}>
      {items.map((it, i) => {
        const p = pop(frame, fps, times[i]);
        const arrowP = i > 0 ? pop(frame, fps, times[i] - 0.15, false) : 0;
        const active = frame / fps >= times[i] && (i === items.length - 1 || frame / fps < times[i + 1]);
        return (
          <React.Fragment key={i}>
            {i > 0 && (
              <div
                style={{
                  fontSize: 64 * unit,
                  color: "var(--brand-accent)",
                  opacity: Math.min(1, arrowP),
                  transform: `scale(${arrowP}) ${vertical ? "rotate(90deg)" : ""}`,
                  lineHeight: 1,
                }}
              >
                ➜
              </div>
            )}
            <div
              style={{
                display: "flex",
                flexDirection: vertical ? "row" : "column",
                alignItems: "center",
                gap: 18 * unit,
                padding: `${14 * unit}px ${26 * unit}px`,
                minWidth: vertical ? 560 * unit : undefined,
                borderRadius: 34 * unit,
                background: active ? "var(--brand-accent)" : "rgba(255,255,255,0.16)",
                color: active ? "var(--brand-background)" : "var(--brand-text)",
                border: "4px solid rgba(255,255,255,0.3)",
                boxShadow: active ? "0 0 40px var(--brand-accent)" : "0 12px 28px rgba(0,0,0,0.25)",
                transform: `scale(${Math.max(0.01, p) * (active ? 1.06 : 1)})`,
                opacity: Math.min(1, p * 2),
              }}
            >
              <div
                style={{
                  width: size * 0.6, height: size * 0.6, borderRadius: "50%", display: "grid", placeItems: "center",
                  fontSize: size * 0.4, background: "rgba(0,0,0,0.18)", fontWeight: 700,
                }}
              >
                {it.icon ?? i + 1}
              </div>
              <div style={{ fontSize: 46 * unit, fontWeight: 700, lineHeight: 1.1, textAlign: vertical ? "left" : "center" }}>{it.label}</div>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};
