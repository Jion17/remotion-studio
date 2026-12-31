import React from "react";
import { interpolate, spring } from "remotion";

export interface TimedWord {
  word: string;
  start: number; // detik, relatif terhadap awal scene
  end: number;
}

/* ---------- Kinetic typography: subtitle karaoke per kata ---------- */

export function chunkWords(words: TimedWord[], maxWords: number): TimedWord[][] {
  const chunks: TimedWord[][] = [];
  let cur: TimedWord[] = [];
  for (const w of words) {
    cur.push(w);
    if (cur.length >= maxWords || (/[.!?,;:]$/.test(w.word) && cur.length >= 2)) {
      chunks.push(cur);
      cur = [];
    }
  }
  if (cur.length) chunks.push(cur);
  return chunks;
}

export const KineticTypography: React.FC<{
  words: TimedWord[];
  frame: number; // frame lokal scene
  fps: number;
  maxWords?: number;
  fontSize?: number;
}> = ({ words, frame, fps, maxWords = 4, fontSize = 72 }) => {
  const t = frame / fps;
  const chunks = chunkWords(words, maxWords);
  if (!chunks.length) return null;

  let active = 0;
  chunks.forEach((c, i) => {
    if (t >= c[0].start - 0.05) active = i;
  });
  const chunk = chunks[active];

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: `0 ${fontSize * 0.28}px`,
        fontSize,
        lineHeight: 1.18,
        fontWeight: 700,
        textAlign: "center",
        textShadow: "0 5px 0 rgba(0,0,0,0.35), 0 0 24px rgba(0,0,0,0.35)",
      }}
    >
      {chunk.map((w, i) => {
        const nextStart = chunk[i + 1]?.start ?? w.end + 0.05;
        const spoken = t >= w.start;
        const isActive = spoken && t < nextStart;
        const pop = spring({
          frame: Math.max(0, frame - Math.round(w.start * fps)),
          fps,
          config: { stiffness: 320, damping: 13, mass: 0.5 },
        });
        return (
          <span
            key={`${active}-${i}`}
            style={{
              display: "inline-block",
              color: isActive ? "var(--brand-accent)" : "var(--brand-text)",
              opacity: spoken ? 1 : 0.38,
              transform: `scale(${isActive ? 1 + 0.14 * pop : 1}) translateY(${spoken ? (1 - pop) * 10 : 0}px)`,
            }}
          >
            {w.word}
          </span>
        );
      })}
    </div>
  );
};

/* ---------- Counter & ProgressRing ---------- */

export const Counter: React.FC<{
  from: number;
  to: number;
  progress: number; // 0..1
  decimals?: number;
  prefix?: string;
  suffix?: string;
  style?: React.CSSProperties;
}> = ({ from, to, progress, decimals = 0, prefix = "", suffix = "", style }) => {
  const p = Math.min(1, Math.max(0, progress));
  const value = from + (to - from) * (1 - Math.pow(1 - p, 3));
  const text = value.toLocaleString("id-ID", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return (
    <span style={{ fontVariantNumeric: "tabular-nums", ...style }}>
      {prefix}
      {text}
      {suffix}
    </span>
  );
};

export const ProgressRing: React.FC<{ progress: number; size?: number; strokeWidth?: number }> = ({
  progress,
  size = 220,
  strokeWidth = 22,
}) => {
  const r = (size - strokeWidth) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--brand-text)" strokeWidth={strokeWidth} opacity={0.2} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="var(--brand-accent)"
        strokeWidth={strokeWidth}
        strokeDasharray={c}
        strokeDashoffset={c * (1 - progress)}
        strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text x={size / 2} y={size / 2} textAnchor="middle" dominantBaseline="central" fontSize={size * 0.26} fontWeight={700} fill="var(--brand-text)">
        {Math.round(progress * 100)}%
      </text>
    </svg>
  );
};

/* ---------- Transisi masuk adegan ---------- */

export const SceneTransition: React.FC<{
  children: React.ReactNode;
  type: "crossfade" | "slide" | "zoom" | "none";
  progress: number; // 0..1
}> = ({ children, type, progress }) => {
  const p = Math.min(1, Math.max(0, progress));
  const e = 1 - Math.pow(1 - p, 3);
  const base: React.CSSProperties = { position: "absolute", inset: 0 };
  if (type === "crossfade") return <div style={{ ...base, opacity: e }}>{children}</div>;
  if (type === "slide")
    return (
      <div style={{ ...base, opacity: interpolate(p, [0, 0.25, 1], [0, 1, 1]), transform: `translateX(${(1 - e) * 12}%)` }}>{children}</div>
    );
  if (type === "zoom")
    return (
      <div style={{ ...base, opacity: interpolate(p, [0, 0.3, 1], [0, 1, 1]), transform: `scale(${0.92 + 0.08 * e})` }}>{children}</div>
    );
  return <div style={base}>{children}</div>;
};

export { VisualElementRenderer } from "@/components/VisualElement";
