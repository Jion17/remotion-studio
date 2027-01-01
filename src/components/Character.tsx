import {MascotBody, type Mascot} from "./character/Mascot";
import React from "react";
import type { Character } from "@/types/storyboard";
import { springPresets, createSpringValue, getMouthOpenness, getBlinkState, getScaleSpring, getFloatOffset } from "@/lib/spring";
import { Brows, Eyes, Mouth } from "@/components/character/Face";

/** Maskot SVG modular. Pusat kepala (0,0), kaki di y≈236. Warna mengikuti CSS variable --brand-*. */
export const CHARACTER_VIEWBOX = "-240 -260 480 520";
export const CHARACTER_ASPECT = 480 / 520;

const SKIN = "#FFD9B0";

interface CharacterProps {
  character: Character;
  frame: number;
  fps: number;
  isTalking: boolean;
  audioAmplitude?: number;
  scale?: number;
  mascot?: Mascot;
  motion?: {lean:number; lift:number; hand:number};
}

const Arm: React.FC<{ x: number; angle: number }> = ({ x, angle }) => (
  <g transform={`translate(${x}, 112) rotate(${angle})`}>
    <line x1={0} y1={0} x2={0} y2={80} stroke="var(--brand-primary)" strokeWidth={24} strokeLinecap="round" />
    <circle cx={0} cy={86} r={18} fill={SKIN} />
  </g>
);

export const CharacterComponent: React.FC<CharacterProps> = ({
  character,
  frame,
  fps,
  isTalking,
  audioAmplitude = 0.5,
  scale = 1,
  motion, mascot,
}) => {
  const { expression, action } = character;
  const t = frame / fps;
  const intro = Math.min(1, createSpringValue(frame, fps, springPresets.bouncy));
  const sc = scale * character.scale * (0.88 + 0.12 * intro) * getScaleSpring(frame, fps, 0.018);
  const floatY = getFloatOffset(frame, fps, 7);
  const blink = getBlinkState(frame, fps, 96);
  const mouth = getMouthOpenness(frame, fps, audioAmplitude, isTalking);

  const thinking = expression === "thinking" || action === "think";
  const celebrating = action === "celebrate";
  const pointing = action === "point" || expression === "pointing";

  let left = 12 + Math.sin(t * 1.6) * 3;
  let right = -12 - Math.sin(t * 1.6) * 3;
  if (isTalking) right = -25 - (Math.sin(t * 3.2) * 0.5 + 0.5) * 32;
  if (pointing) right = -112 + Math.sin(t * 4) * 4;
  if (thinking) right = -150;
  if (celebrating) {
    left = 155 + Math.sin(t * 8) * 10;
    right = -155 - Math.sin(t * 8 + 1) * 10;
  }
  if (motion) {
    if (!thinking) right -= motion.hand;
    left += motion.hand * .35;
  }
  const blush = expression === "happy" ? 0.55 : 0.3;

  return (
    <g>
      <ellipse cx={0} cy={236} rx={92} ry={14} fill="rgba(0,0,0,0.22)" />
      <g transform={`translate(0, ${236 + floatY + (motion?.lift ?? 0)}) rotate(${motion?.lean ?? 0}) scale(${sc}) translate(0, -236)`}>
        {mascot ? <MascotBody {...{mascot,expression,blink,mouth,left,right,t}}/> : <>
        <ellipse cx={-36} cy={224} rx={32} ry={14} fill="var(--brand-secondary)" />
        <ellipse cx={36} cy={224} rx={32} ry={14} fill="var(--brand-secondary)" />
        <rect x={-70} y={80} width={140} height={142} rx={52} fill="var(--brand-primary)" stroke="var(--brand-secondary)" strokeWidth={6} />
        <ellipse cx={0} cy={152} rx={40} ry={50} fill="var(--brand-text)" opacity={0.25} />
        <Arm x={-68} angle={left} />
        <Arm x={68} angle={right} />
        <line x1={0} y1={-118} x2={0} y2={-160} stroke="var(--brand-secondary)" strokeWidth={8} strokeLinecap="round" />
        <circle cx={0} cy={-172} r={14 + Math.sin(t * 5) * 2} fill="var(--brand-accent)" />
        <circle cx={-122} cy={4} r={20} fill="var(--brand-secondary)" />
        <circle cx={122} cy={4} r={20} fill="var(--brand-secondary)" />
        <circle cx={0} cy={0} r={120} fill="var(--brand-primary)" stroke="var(--brand-secondary)" strokeWidth={6} />
        <ellipse cx={0} cy={10} rx={96} ry={82} fill="var(--brand-text)" />
        <ellipse cx={-72} cy={30} rx={14} ry={10} fill="var(--brand-accent)" opacity={blush} />
        <ellipse cx={72} cy={30} rx={14} ry={10} fill="var(--brand-accent)" opacity={blush} />
        <Eyes expression={expression} blink={blink} />
        <Brows expression={expression} />
        <Mouth expression={expression} openness={mouth} />
        </>}
        {thinking && (
          <g opacity={intro}>
            <circle cx={140} cy={-120} r={7} fill="var(--brand-text)" />
            <circle cx={156} cy={-144} r={11} fill="var(--brand-text)" />
            <circle cx={176} cy={-186} r={36} fill="var(--brand-text)" />
            <text x={176} y={-172} fontSize={46} fontWeight={700} textAnchor="middle" fill="var(--brand-background)">?</text>
          </g>
        )}
        {celebrating &&
          Array.from({ length: 8 }).map((_, i) => {
            const a = ((i * 45 + t * 60) * Math.PI) / 180;
            const r = 168 + Math.sin(t * 5 + i) * 12;
            return (
              <circle
                key={i}
                cx={Math.cos(a) * r}
                cy={-20 + Math.sin(a) * r * 0.75}
                r={7}
                fill={i % 2 ? "var(--brand-accent)" : "var(--brand-secondary)"}
              />
            );
          })}
      </g>
    </g>
  );
};

export default CharacterComponent;
