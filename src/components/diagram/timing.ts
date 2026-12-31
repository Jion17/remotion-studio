import { spring } from "remotion";
import type { DiagramItem } from "@/types/storyboard";
import type { TimedWord } from "@/components/SceneElements";

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

/**
 * Waktu muncul (detik, relatif awal scene) tiap item.
 * Prioritas: kata `cue` yang diucapkan -> bagi rata sepanjang ucapan.
 */
export function itemTimes(items: DiagramItem[], words: TimedWord[], speechEnd: number): number[] {
  const n = items.length;
  const fallback = (i: number) => 0.35 + (i / Math.max(1, n)) * Math.max(1, speechEnd - 0.8);
  let cursor = 0;
  const times = items.map((it, i) => {
    const cue = it.cue ? norm(it.cue) : "";
    if (cue) {
      for (let k = cursor; k < words.length; k++) {
        if (norm(words[k].word).includes(cue)) {
          cursor = k + 1;
          return Math.max(0.2, words[k].start - 0.1);
        }
      }
    }
    return fallback(i);
  });
  // Pastikan urut naik agar alur terbaca benar
  for (let i = 1; i < n; i++) if (times[i] < times[i - 1] + 0.25) times[i] = times[i - 1] + 0.25;
  return times;
}

export const pop = (frame: number, fps: number, at: number, bouncy = true) =>
  spring({
    frame: Math.max(0, frame - Math.round(at * fps)),
    fps,
    config: bouncy ? { stiffness: 260, damping: 13, mass: 0.6 } : { stiffness: 140, damping: 22 },
  });
