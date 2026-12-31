import React from "react";
import type { FaceExpression } from "@/types/storyboard";

const DARK = "var(--brand-background)";

const BROWS: Record<FaceExpression, { l: string; r: string }> = {
  neutral: { l: "M -66 -44 Q -44 -52 -22 -44", r: "M 22 -44 Q 44 -52 66 -44" },
  happy: { l: "M -66 -52 Q -44 -64 -22 -52", r: "M 22 -52 Q 44 -64 66 -52" },
  thinking: { l: "M -66 -38 Q -44 -44 -22 -54", r: "M 22 -64 Q 44 -78 66 -62" },
  surprised: { l: "M -66 -66 Q -44 -80 -22 -66", r: "M 22 -66 Q 44 -80 66 -66" },
  pointing: { l: "M -66 -44 Q -44 -52 -22 -44", r: "M 22 -56 Q 44 -68 66 -52" },
};

const CLOSED: Record<FaceExpression, string> = {
  neutral: "M -24 46 Q 0 62 24 46",
  happy: "M -36 36 Q 0 88 36 36 Z",
  thinking: "M -16 54 Q 4 48 24 58",
  surprised: "",
  pointing: "M -24 50 Q 4 64 28 42",
};

export const Eyes: React.FC<{ expression: FaceExpression; blink: number }> = ({ expression, blink }) => {
  const look = expression === "thinking" ? { x: 8, y: -8 } : expression === "pointing" ? { x: 4, y: 0 } : { x: 0, y: 0 };
  return (
    <>
      {[-44, 44].map((cx) =>
        expression === "happy" ? (
          <path
            key={cx}
            d={`M ${cx - 20} 0 Q ${cx} -32 ${cx + 20} 0`}
            stroke={DARK}
            strokeWidth={9}
            strokeLinecap="round"
            fill="none"
          />
        ) : (
          <g key={cx}>
            <ellipse
              cx={cx + look.x}
              cy={-8 + look.y}
              rx={expression === "surprised" ? 20 : 16}
              ry={(expression === "surprised" ? 30 : 22) * Math.max(0.08, blink)}
              fill={DARK}
            />
            {blink > 0.6 && <circle cx={cx + look.x + 5} cy={-16 + look.y} r={6} fill="#FFFFFF" />}
          </g>
        )
      )}
    </>
  );
};

export const Brows: React.FC<{ expression: FaceExpression }> = ({ expression }) => (
  <>
    <path d={BROWS[expression].l} stroke={DARK} strokeWidth={8} strokeLinecap="round" fill="none" />
    <path d={BROWS[expression].r} stroke={DARK} strokeWidth={8} strokeLinecap="round" fill="none" />
  </>
);

/** openness 0..1 dari lip-sync; di bawah 0.12 dianggap mulut tertutup. */
export const Mouth: React.FC<{ expression: FaceExpression; openness: number }> = ({ expression, openness }) => {
  if (openness >= 0.12 || expression === "surprised") {
    const open = openness >= 0.12;
    const rx = open ? 20 + openness * 8 : 14;
    const ry = open ? 6 + openness * 20 : 20;
    return (
      <g>
        <ellipse cx={0} cy={52 + ry * 0.3} rx={rx} ry={ry} fill={DARK} />
        {open && <ellipse cx={0} cy={52 + ry * 0.75} rx={rx * 0.55} ry={ry * 0.4} fill="var(--brand-accent)" />}
      </g>
    );
  }
  if (expression === "happy") {
    return (
      <g>
        <path d={CLOSED.happy} fill={DARK} />
        <ellipse cx={0} cy={58} rx={13} ry={6} fill="var(--brand-accent)" />
      </g>
    );
  }
  return <path d={CLOSED[expression]} stroke={DARK} strokeWidth={7} strokeLinecap="round" fill="none" />;
};
