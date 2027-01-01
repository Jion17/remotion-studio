import React from "react";
import type { DiagramProps } from "@/components/diagram/types";

/** Gerak dasar per item (t = detik sejak item muncul). */
function motionStyle(motion: string | undefined, t: number, i: number): React.CSSProperties {
  switch (motion) {
    case "spin": return { transform: `rotate(${t * 90}deg)` };
    case "pulse": return { transform: `scale(${1 + Math.sin(t * 5) * 0.12})` };
    case "shake": return { transform: `translateX(${Math.sin(t * 28) * 8}px) rotate(${Math.sin(t * 28) * 4}deg)` };
    case "float": return { transform: `translateY(${Math.sin(t * 2.4 + i) * 16}px)` };
    case "grow": return { transform: `scale(${Math.min(1.5, 0.7 + t * 0.5)})` };
    case "slide": return { transform: `translateX(${Math.sin(t * 1.6) * 60}px)` };
    case "bounce":
    default: return { transform: `translateY(${-Math.abs(Math.sin(t * 4 + i)) * 34}px)` };
  }
}

/**
 * Ilustrasi emoji bergerak. Item bermotion "orbit" mengelilingi item pertama (mis. bumi mengitari matahari).
 * Label singkat muncul di bawah tiap item.
 */
export const SceneView: React.FC<DiagramProps> = ({ pop, items, times, frame, fps, unit }) => {
  const R = 190 * unit;
  const center = items.findIndex((it) => it.motion !== "orbit") ;
  const hasOrbit = items.some((it) => it.motion === "orbit");
  return (
    <div style={{ position: "relative", width: "100%", minHeight: (hasOrbit ? R * 2 + 140 : 330) * unit, display: "flex", alignItems: "center", justifyContent: "center", gap: 40 * unit, flexWrap: "wrap" }}>
      {items.map((it, i) => {
        const p = pop(frame, fps, times[i]);
        const t = Math.max(0, frame / fps - times[i]);
        const orbiting = it.motion === "orbit" && hasOrbit && i !== center;
        const base: React.CSSProperties = orbiting
          ? {
              position: "absolute", left: "50%", top: "50%",
              transform: `translate(${Math.cos(t * 1.6 + i) * R - 50 * unit}px, ${Math.sin(t * 1.6 + i) * R * 0.62 - 50 * unit}px)`,
            }
          : motionStyle(it.motion, t, i);
        return (
          // Label sengaja di luar elemen yang bergerak: teks yang ikut berputar
          // (motion "spin") tidak terbaca.
          <div key={i} style={{ ...(orbiting ? base : { textAlign: "center" }), opacity: Math.min(1, p * 2), scale: String(Math.max(0.01, p)) }}>
            <div style={{ ...(orbiting ? {} : base), fontSize: (orbiting ? 110 : 230) * unit, lineHeight: 1, filter: "drop-shadow(0 12px 16px rgba(0,0,0,0.35))", textAlign: "center" }}>
              {it.icon ?? "✨"}
            </div>
            <div style={{ fontSize: 42 * unit, fontWeight: 700, marginTop: 10 * unit, textAlign: "center", textShadow: "0 3px 0 rgba(0,0,0,0.4)" }}>{it.label}</div>
          </div>
        );
      })}
    </div>
  );
};
