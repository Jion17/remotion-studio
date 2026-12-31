/**
 * Spring Physics Presets for Remotion
 * Using Remotion's built-in `spring()` and `interpolate()`
 */

import { interpolate, spring } from "remotion";

export interface SpringConfig {
  stiffness: number;
  damping: number;
  mass?: number;
}

export const springPresets: Record<string, SpringConfig> = {
  // Gentle, organic movements
  gentle: { stiffness: 120, damping: 18, mass: 1 },
  bouncy: { stiffness: 180, damping: 12, mass: 1 },
  stiff: { stiffness: 280, damping: 22, mass: 1 },
  
  // Character-specific
  breathe: { stiffness: 80, damping: 20, mass: 1.5 },
  float: { stiffness: 60, damping: 15, mass: 2 },
  headBob: { stiffness: 150, damping: 18, mass: 0.8 },
  
  // UI/Transitions
  quick: { stiffness: 300, damping: 25, mass: 0.5 },
  smooth: { stiffness: 200, damping: 20, mass: 1 },
  elastic: { stiffness: 250, damping: 10, mass: 1 },
  
  // Text/Typography
  typewriter: { stiffness: 400, damping: 30, mass: 0.3 },
  pop: { stiffness: 350, damping: 15, mass: 0.5 },
  
  // Counters/Numbers
  counter: { stiffness: 180, damping: 22, mass: 1 },
};

/**
 * Create a spring animation value for a given frame
 */
export function createSpringValue(
  frame: number,
  fps: number,
  config: SpringConfig = springPresets.gentle
): number {
  return spring({
    frame,
    fps,
    config: {
      stiffness: config.stiffness,
      damping: config.damping,
      mass: config.mass ?? 1,
    },
  });
}

/**
 * Interpolate a value based on spring progress (0-1)
 */
export function interpolateSpring(
  springValue: number,
  inputRange: number[],
  outputRange: number[] | string[]
): number | string {
  return interpolate(springValue, inputRange as any, outputRange as any, { 
    extrapolateLeft: "clamp", 
    extrapolateRight: "clamp" 
  }) as number | string;
}

/**
 * Spring-based scale animation (for breathe/float)
 */
export function getScaleSpring(frame: number, fps: number, intensity: number = 0.02): number {
  // Siklus nafas ~3.4 detik. (Spring murni berhenti setelah settle, jadi pakai sinus agar terus bergerak.)
  return 1 + Math.sin(((frame / fps) * Math.PI * 2) / 3.4) * intensity;
}

/**
 * Spring-based Y offset (for floating)
 */
export function getFloatOffset(frame: number, fps: number, intensity: number = 8): number {
  return Math.sin(((frame / fps) * Math.PI * 2) / 2.6) * intensity;
}

/**
 * Mouth openness for lip-sync (0-1)
 * Driven by audio amplitude or simple frame-based approximation
 */
export function getMouthOpenness(
  frame: number,
  fps: number,
  audioAmplitude: number = 0, // 0-1 from audio analysis
  isTalking: boolean = false
): number {
  if (!isTalking) return 0;

  // Lip-sync prosedural: dua gelombang tak-sinkron meniru suku kata, diskalakan amplitudo.
  const wave =
    Math.abs(Math.sin(frame * 0.9)) * 0.55 + Math.abs(Math.sin(frame * 0.43 + 1)) * 0.35;
  return Math.min(1, Math.max(0, wave * (0.6 + audioAmplitude * 0.8)));
}

/**
 * Blink animation (returns 0 = closed, 1 = open)
 */
export function getBlinkState(frame: number, fps: number, blinkInterval: number = 120): number {
  const frameInCycle = frame % blinkInterval;
  const blinkDuration = 6; // frames at 30fps = 0.2s
  
  if (frameInCycle < blinkDuration) {
    // Blink curve: close -> open
    const progress = frameInCycle / blinkDuration;
    return progress < 0.5 ? 1 - progress * 2 : (progress - 0.5) * 2;
  }
  return 1; // Eye open
}

/**
 * Expression morphing - interpolate between expression keyframes
 */
export function getExpressionMorph(
  frame: number,
  fps: number,
  fromExpression: string,
  toExpression: string,
  transitionDuration: number = 15 // frames
): number {
  // This would be driven by scene transitions
  // For now, return 0 or 1 based on current expression
  return fromExpression === toExpression ? 1 : 0;
}