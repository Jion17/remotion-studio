import type { DiagramItem } from "@/types/storyboard";

export type { DiagramItem };

export interface DiagramProps {
  items: DiagramItem[];
  /** Detik (relatif awal scene) kapan tiap item muncul. */
  times: number[];
  frame: number;
  fps: number;
  /** Faktor ukuran (1 = portrait). */
  unit: number;
  vertical: boolean;
  title?: string;
}
