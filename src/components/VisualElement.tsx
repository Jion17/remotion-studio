import React from "react";
import { Img, interpolate } from "remotion";
import type { VisualElement, VisualAnimation } from "@/types/storyboard";
import { springPresets, createSpringValue } from "@/lib/spring";
import { Counter, ProgressRing } from "@/components/SceneElements";

function animStyle(a: VisualAnimation, p: number): React.CSSProperties {
  if (a === "slide-up") return { opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 70}px)` };
  if (a === "pop") return { opacity: Math.min(1, p * 2), transform: `scale(${0.4 + 0.6 * p})` };
  return { opacity: Math.min(1, p * 1.4) };
}

/** Satu elemen infografis. `frame` = frame lokal scene, `unit` = faktor ukuran (1 = portrait). */
export const VisualElementRenderer: React.FC<{
  element: VisualElement;
  frame: number;
  fps: number;
  delayFrames?: number;
  unit?: number;
}> = ({ element, frame, fps, delayFrames = 0, unit = 1 }) => {
  const local = Math.max(0, frame - delayFrames);
  const p = createSpringValue(local, fps, element.animation === "pop" ? springPresets.pop : springPresets.gentle);
  const style = animStyle(element.animation, p);
  const count = interpolate(local, [0, fps * 1.4], [0, 1], { extrapolateRight: "clamp" });
  const asNumber = Number(element.content);

  if (element.type === "icon")
    return (
      <div style={{ ...style, fontSize: 190 * unit, lineHeight: 1, filter: "drop-shadow(0 12px 18px rgba(0,0,0,0.35))" }}>
        {element.content}
      </div>
    );

  if (element.type === "text-card")
    return (
      <div
        style={{
          ...style,
          maxWidth: 880 * unit + 160,
          padding: `${28 * unit}px ${40 * unit}px`,
          borderRadius: 36 * unit,
          background: "rgba(255,255,255,0.14)",
          border: "3px solid rgba(255,255,255,0.28)",
          borderLeft: `${14 * unit}px solid var(--brand-accent)`,
          fontSize: 54 * unit,
          fontWeight: 700,
          lineHeight: 1.2,
          textAlign: "center",
          color: "var(--brand-text)",
          boxShadow: "0 16px 40px rgba(0,0,0,0.25)",
        }}
      >
        {element.content}
      </div>
    );

  if (element.type === "counter") {
    const target = element.value ?? (Number.isNaN(asNumber) ? 0 : asNumber);
    return (
      <div style={{ ...style, textAlign: "center", color: "var(--brand-text)" }}>
        <Counter
          from={0}
          to={target}
          progress={count}
          style={{ fontSize: 170 * unit, fontWeight: 700, color: "var(--brand-accent)", textShadow: "0 8px 0 rgba(0,0,0,0.3)" }}
        />
        {Number.isNaN(asNumber) && <div style={{ fontSize: 46 * unit, fontWeight: 500 }}>{element.content}</div>}
      </div>
    );
  }

  if (element.type === "chart") {
    const target = Math.min(1, Math.max(0, (element.value ?? 70) / 100));
    return (
      <div style={{ ...style, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 * unit, color: "var(--brand-text)" }}>
        <ProgressRing progress={target * count} size={250 * unit} strokeWidth={26 * unit} />
        <div style={{ fontSize: 44 * unit, fontWeight: 500, textAlign: "center" }}>{element.content}</div>
      </div>
    );
  }

  if (element.type === "image")
    return (
      <Img
        src={element.content}
        style={{ ...style, maxWidth: 900 * unit, maxHeight: 560 * unit, borderRadius: 28 * unit, boxShadow: "0 16px 40px rgba(0,0,0,0.35)" }}
      />
    );

  return null;
};
