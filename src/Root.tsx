import React from "react";
import { Composition, type CalculateMetadataFunction } from "remotion";
import "./index.css";
import { StoryboardSchema, type Storyboard } from "@/types/storyboard";
import { brandPresets } from "@/lib/colors";
import { ShortsExplainer } from "@/compositions/ShortsExplainer";
import { LongExplainer } from "@/compositions/LongExplainer";

const FPS = 30;

const sample = (format: "shorts" | "long"): Storyboard => ({
  metadata: {
    title: "Contoh Explainer",
    format,
    aspectRatio: format === "shorts" ? "9:16" : "16:9",
    totalDuration: 12,
    audioFile: "",
    fps: FPS,
    width: format === "shorts" ? 1080 : 1920,
    height: format === "shorts" ? 1920 : 1080,
    brandColors: brandPresets.default,
    faceless: false,
  },
  scenes: [
    {
      id: "scene-1", narration: "Tahukah kamu, gurita punya tiga jantung?", audioStart: 0, audioEnd: 3, duration: 4,
      focus: "character" as const,
      character: { expression: "surprised", position: "center", scale: 1, action: "talk" },
      visuals: [{ type: "icon", content: "🐙", animation: "pop" }, { type: "counter", content: "jantung", value: 3, animation: "slide-up" }],
      background: { type: "gradient", colors: ["#0F172A", "#1E3A8A"] }, transition: { type: "zoom", duration: 0.5 },
    },
    {
      id: "scene-2", narration: "Dua jantung memompa darah ke insang.", audioStart: 4, audioEnd: 7, duration: 4,
      focus: "character" as const,
      character: { expression: "pointing", position: "center", scale: 1, action: "point" },
      visuals: [{ type: "chart", content: "darah ke insang", value: 66, animation: "fade" }],
      background: { type: "gradient", colors: ["#1E3A8A", "#7C3AED"] }, transition: { type: "slide", duration: 0.5 },
    },
    {
      id: "scene-3", narration: "Luar biasa, bukan?", audioStart: 8, audioEnd: 10, duration: 4,
      focus: "character" as const,
      character: { expression: "happy", position: "center", scale: 1, action: "celebrate" },
      visuals: [{ type: "text-card", content: "Subscribe untuk fakta unik lainnya!", animation: "slide-up" }],
      background: { type: "particle", colors: ["#7C3AED", "#EC4899"] }, transition: { type: "crossfade", duration: 0.5 },
    },
  ],
});

const calc: CalculateMetadataFunction<Storyboard> = ({ props }) => {
  const s = StoryboardSchema.parse(props); // validasi + isi default
  const last = s.scenes[s.scenes.length - 1];
  const seconds = Math.max(s.metadata.totalDuration, last.audioStart + last.duration);
  return { props: s, durationInFrames: Math.ceil(seconds * s.metadata.fps) + 15, fps: s.metadata.fps };
};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="ShortsExplainer" component={ShortsExplainer} width={1080} height={1920} fps={FPS} durationInFrames={360} defaultProps={sample("shorts")} calculateMetadata={calc} />
    <Composition id="LongExplainer" component={LongExplainer} width={1920} height={1080} fps={FPS} durationInFrames={360} defaultProps={sample("long")} calculateMetadata={calc} />
  </>
);
