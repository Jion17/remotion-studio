"use client";

import React from "react";
import { Character, FaceExpression, CharacterAction } from "@/types/storyboard";
import { springPresets, getMouthOpenness, getBlinkState, getScaleSpring, getFloatOffset } from "@/lib/spring";
import { cn } from "@/lib/utils";

interface CharacterProps {
  character: Character;
  frame: number;
  fps: number;
  isTalking: boolean;
  audioAmplitude?: number;
  className?: string;
  scale?: number;
}

const MOUTH_SHAPES: Record<string, string> = {
  A: "M 20 35 Q 30 55 40 35 Q 30 45 20 35 Z",
  E: "M 20 32 Q 30 42 40 32 Q 30 38 20 32 Z",
  I: "M 20 30 Q 30 35 40 30 Q 30 33 20 30 Z",
  O: "M 30 25 Q 30 45 30 65 Q 50 45 30 25 Z",
  U: "M 25 30 Q 30 50 35 30 Q 30 40 25 30 Z",
  closed: "M 20 35 Q 30 35 40 35",
};

const EYE_SHAPES: Record<FaceExpression, { left: string; right: string; browLeft: string; browRight: string }> = {
  neutral: { left: "M 22 20 Q 27 20 32 20 Q 27 28 22 28 Z", right: "M 38 20 Q 43 20 48 20 Q 43 28 38 28 Z", browLeft: "M 18 14 Q 27 12 36 14", browRight: "M 36 14 Q 45 12 54 14" },
  happy: { left: "M 22 22 Q 27 18 32 22 Q 27 30 22 30 Z", right: "M 38 22 Q 43 18 48 22 Q 43 30 38 30 Z", browLeft: "M 18 16 Q 27 10 36 16", browRight: "M 36 16 Q 45 10 54 16" },
  thinking: { left: "M 22 22 Q 27 18 32 22 Q 27 28 22 28 Z", right: "M 38 24 Q 43 26 48 24 Q 43 30 38 30 Z", browLeft: "M 18 12 Q 27 10 36 14", browRight: "M 36 16 Q 45 8 54 16" },
  surprised: { left: "M 22 16 Q 27 16 32 16 Q 27 32 22 32 Z", right: "M 38 16 Q 43 16 48 16 Q 43 32 38 32 Z", browLeft: "M 18 8 Q 27 4 36 8", browRight: "M 36 8 Q 45 4 54 8" },
  pointing: { left: "M 22 20 Q 27 20 32 20 Q 27 28 22 28 Z", right: "M 38 20 Q 43 20 48 20 Q 43 28 38 28 Z", browLeft: "M 18 14 Q 27 12 36 14", browRight: "M 36 14 Q 45 12 54 14" },
};

export const CharacterComponent: React.FC<CharacterProps> = ({
  character, frame, fps, isTalking, audioAmplitude = 0, className, scale = 1,
}) => {
  const { expression, position = "center", action = "idle" } = character;
  const breatheScale = getScaleSpring(frame, fps, 0.015);
  const floatY = getFloatOffset(frame, fps, 4);
  const mouthOpenness = getMouthOpenness(frame, fps, audioAmplitude, isTalking && action === "talk");
  const blinkState = getBlinkState(frame, fps);
  const posX = position === "left" ? -80 : position === "right" ? 80 : 0;
  const posY = action === "point" ? -20 : 0;
  let mouthPath = MOUTH_SHAPES.closed;
  if (mouthOpenness > 0.7) mouthPath = MOUTH_SHAPES.A;
  else if (mouthOpenness > 0.5) mouthPath = MOUTH_SHAPES.O;
  else if (mouthOpenness > 0.3) mouthPath = MOUTH_SHAPES.E;
  else if (mouthOpenness > 0.1) mouthPath = MOUTH_SHAPES.I;
  const eyes = EYE_SHAPES[expression];
  const isThinking = action === "think" || expression === "thinking";
  const isCelebrating = action === "celebrate";
  const isPointing = action === "point" || expression === "pointing";
  const leftArmRotation = isPointing ? -45 : isCelebrating ? -60 : 0;
  const rightArmRotation = isPointing ? 45 : isCelebrating ? 60 : 0;

  return (
    <g className={cn("character-root", className)} transform={`translate(${posX}, ${posY + floatY}) scale(${breatheScale * scale})`} style={{ transformOrigin: "center bottom" }}>
      <ellipse cx={0} cy={110} rx={35 * scale} ry={8 * scale} fill="rgba(0,0,0,0.15)" filter="blur(2px)" />
      <g transform="translate(0, 20)">
        <path d="M -30 0 Q -30 -40 0 -55 Q 30 -40 30 0 Z" fill="var(--brand-primary)" stroke="var(--brand-secondary)" strokeWidth={2} />
        <g transform={`translate(-35, -10) rotate(${leftArmRotation})`}><path d="M 0 0 L 0 45" stroke="var(--brand-primary)" strokeWidth={8} strokeLinecap="round" /><circle cx={0} cy={45} r={10} fill="#FFDBAC" /></g>
        <g transform={`translate(35, -10) rotate(${rightArmRotation})`}><path d="M 0 0 L 0 45" stroke="var(--brand-primary)" strokeWidth={8} strokeLinecap="round" /><circle cx={0} cy={45} r={10} fill="#FFDBAC" /></g>
      </g>
      <g transform="translate(0, -50)">
        <ellipse cx={0} cy={-10} rx={35} ry={40} fill="var(--brand-primary)" stroke="var(--brand-secondary)" strokeWidth={2} />
        <ellipse cx={-38} cy={-15} rx={8} ry={12} fill="var(--brand-primary)" /><ellipse cx={38} cy={-15} rx={8} ry={12} fill="var(--brand-primary)" />
        {expression === "happy" && <path d="M -30 -45 Q 0 -65 30 -45 Q 20 -40 -20 -40 Z" fill="var(--brand-accent)" opacity={0.9} />}
        <g transform={`scale(${blinkState}, 1) translate(0, ${(1 - blinkState) * 4})`}>
          <path d={eyes.left} fill="var(--brand-text)" stroke="var(--brand-background)" strokeWidth={1} />
          <circle cx={27} cy={24} r={isThinking ? 3 : 5} fill="var(--brand-background)" transform={`translate(${isThinking ? -2 : 0}, 0)`} />
          <path d={eyes.right} fill="var(--brand-text)" stroke="var(--brand-background)" strokeWidth={1} />
          <circle cx={43} cy={24} r={isThinking ? 3 : 5} fill="var(--brand-background)" transform={`translate(${isThinking ? 2 : 0}, 0)`} />
        </g>
        <path d={eyes.browLeft} stroke="var(--brand-background)" strokeWidth={3} strokeLinecap="round" fill="none" />
        <path d={eyes.browRight} stroke="var(--brand-background)" strokeWidth={3} strokeLinecap="round" fill="none" />
        <path d="M -3 0 Q 0 6 3 0" stroke="var(--brand-secondary)" strokeWidth={2} fill="none" opacity={0.6} />
        <g transform="translate(0, 25)">
          <path d={mouthPath} fill="var(--brand-background)" stroke="var(--brand-secondary)" strokeWidth={2} />
          {(expression === "happy" || mouthOpenness > 0.5) && <path d="M -15 0 L -8 -8 L -1 -2 L 6 -8 L 15 0" stroke="var(--brand-text)" strokeWidth={1.5} fill="none" opacity={0.8} />}
        </g>
        {expression === "happy" && [
          <circle key="blushL" cx={-28} cy={35} r={8} fill="var(--brand-accent)" opacity={0.3} />,
          <circle key="blushR" cx={28} cy={35} r={8} fill="var(--brand-accent)" opacity={0.3} />,
        ]}
        {isThinking && <g transform="translate(50, -60) scale(0.7)"><circle cx={0} cy={0} r={20} fill="var(--brand-text)" opacity={0.9} /><circle cx={-8} cy={-5} r={5} fill="var(--brand-primary)" /><circle cx={5} cy={8} r={3} fill="var(--brand-primary)" /><circle cx={12} cy={-2} r={4} fill="var(--brand-primary)" /></g>}
      </g>
      {isCelebrating && <g transform="translate(0, -80)">{[0,60,120,180,240,300].map((angle, i) => <g key={i} transform={`rotate(${angle + frame * 2})`}><path d="M 0 -50 L 0 -70" stroke="var(--brand-accent)" strokeWidth={3} strokeLinecap="round" opacity={0.7} /><circle cx={0} cy={-75} r={4} fill="var(--brand-accent)" /></g>)}</g>}
    </g>
  );
};

export const CharacterPreview: React.FC<{ expression?: FaceExpression; className?: string }> = ({ expression = "neutral", className }) => {
  const eyes = EYE_SHAPES[expression];
  return (<svg className={cn("character-preview", className)} width={120} height={120} viewBox="-40 -80 80 160" style={{ overflow: "visible" }}><g transform="translate(0, -20)"><ellipse cx={0} cy={-10} rx={35} ry={40} fill="var(--brand-primary)" stroke="var(--brand-secondary)" strokeWidth={2} /><path d={eyes.left} fill="var(--brand-text)" /><circle cx={27} cy={24} r={5} fill="var(--brand-background)" /><path d={eyes.right} fill="var(--brand-text)" /><circle cx={43} cy={24} r={5} fill="var(--brand-background)" /><path d={eyes.browLeft} stroke="var(--brand-background)" strokeWidth={3} strokeLinecap="round" fill="none" /><path d={eyes.browRight} stroke="var(--brand-background)" strokeWidth={3} strokeLinecap="round" fill="none" /><path d={MOUTH_SHAPES.closed} fill="var(--brand-background)" stroke="var(--brand-secondary)" strokeWidth={2} transform="translate(0, 25)" /></g></svg>);
};

export default CharacterComponent;