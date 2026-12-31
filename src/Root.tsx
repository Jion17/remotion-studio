"use client";

import React from "react";
import { registerRoot } from "remotion";
import { ShortsExplainer } from "@/compositions/ShortsExplainer";
import { LongExplainer } from "@/compositions/LongExplainer";
import { Storyboard } from "@/types/storyboard";
import { brandPresets } from "@/lib/colors";

// Default storyboard for preview
const defaultStoryboard: Storyboard = {
  metadata: {
    title: "Sample Explainer Video",
    format: "shorts",
    aspectRatio: "9:16",
    totalDuration: 60,
    audioFile: "voiceover.mp3",
    fps: 30,
    width: 1080,
    height: 1920,
    brandColors: brandPresets.default,
  },
  scenes: [
    {
      id: "scene-1",
      narration: "Halo! Selamat datang di channel kami. Hari ini kita akan bahas topik menarik.",
      audioStart: 0,
      audioEnd: 10,
      duration: 10,
      character: { expression: "happy", position: "center", action: "talk", scale: 1 },
      visuals: [
        { type: "icon", content: "🎬", animation: "pop" },
        { type: "text-card", content: "Selamat Datang!", animation: "slide-up" },
      ],
      background: { type: "gradient", colors: ["#0F172A", "#1E3A8A"] },
      transition: { type: "crossfade", duration: 0.5 },
    },
    {
      id: "scene-2",
      narration: "Poin pertama, konsep ini sangat penting untuk dipahami.",
      audioStart: 10,
      audioEnd: 20,
      duration: 10,
      character: { expression: "thinking", position: "left", action: "think", scale: 1 },
      visuals: [
        { type: "icon", content: "💡", animation: "fade" },
        { type: "counter", content: "42", value: 42, animation: "pop" },
      ],
      background: { type: "gradient", colors: ["#1E3A8A", "#7C3AED"] },
      transition: { type: "slide", duration: 0.5 },
    },
    {
      id: "scene-3",
      narration: "Dan poin kedua, aplikasi nyatanya menakjubkan!",
      audioStart: 20,
      audioEnd: 30,
      duration: 10,
      character: { expression: "surprised", position: "right", action: "celebrate", scale: 1 },
      visuals: [
        { type: "chart", content: "progress", animation: "draw" },
        { type: "icon", content: "🚀", animation: "pop" },
      ],
      background: { type: "gradient", colors: ["#7C3AED", "#EC4899"] },
      transition: { type: "crossfade", duration: 0.5 },
    },
    {
      id: "scene-4",
      narration: "Terima kasih sudah menonton, jangan lupa subscribe!",
      audioStart: 30,
      audioEnd: 45,
      duration: 15,
      character: { expression: "pointing", position: "center", action: "point", scale: 1 },
      visuals: [
        { type: "text-card", content: "Subscribe Now!", animation: "slide-up" },
        { type: "icon", content: "🔔", animation: "pop" },
      ],
      background: { type: "gradient", colors: ["#EC4899", "#F59E0B"] },
      transition: { type: "zoom", duration: 0.5 },
    },
  ],
};

export const RemotionRoot: React.FC = () => {
  // Composition registration is handled by remotion.config.ts
  // This file just exports the compositions for the studio
  return null;
};

export const compositions = [
  {
    id: "ShortsExplainer",
    component: ShortsExplainer,
    inputProps: defaultStoryboard,
    durationInFrames: 1800,
    fps: 30,
    width: 1080,
    height: 1920,
    defaultProps: defaultStoryboard,
  },
  {
    id: "LongExplainer",
    component: LongExplainer,
    inputProps: defaultStoryboard,
    durationInFrames: 9000,
    fps: 30,
    width: 1920,
    height: 1080,
    defaultProps: defaultStoryboard,
  },
];

export default RemotionRoot;