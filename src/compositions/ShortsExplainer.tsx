"use client";

import React from "react";
import { Composition, useVideoConfig, useCurrentFrame, Audio, AbsoluteFill } from "remotion";
import { Storyboard, Scene } from "@/types/storyboard";
import { CharacterComponent } from "@/components/Character";
import { KineticTypography, VisualElementRenderer, SceneTransition } from "@/components/SceneElements";
import { getSubtitleState, parseWebVTT } from "@/lib/audio";
import { cn } from "@/lib/utils";

interface ShortsExplainerProps {
  storyboard: Storyboard;
}

export const ShortsExplainer: React.FC<ShortsExplainerProps> = ({ storyboard }) => {
  const { metadata, scenes } = storyboard;
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const frame = useCurrentFrame();
  const currentTime = frame / fps;
  
  // Find current scene
  let currentScene: Scene | null = null;
  let sceneStartTime = 0;
  let sceneIndex = 0;
  
  for (let i = 0; i < scenes.length; i++) {
    const scene = scenes[i];
    const start = scene.audioStart;
    const end = scene.audioEnd;
    if (currentTime >= start && currentTime < end) {
      currentScene = scene;
      sceneStartTime = start;
      sceneIndex = i;
      break;
    }
    if (i === scenes.length - 1 && currentTime >= end) {
      currentScene = scene;
      sceneStartTime = start;
      sceneIndex = i;
    }
  }
  
  if (!currentScene) {
    return <div className="absolute inset-0 bg-black" />;
  }
  
  const sceneProgress = (currentTime - sceneStartTime) / currentScene.duration;
  const clampedProgress = Math.max(0, Math.min(1, sceneProgress));
  
  // Parse subtitle words for kinetic typography
  const narrationWords = currentScene.narration.split(/\s+/).filter(w => w.length > 0);
  const wordDuration = currentScene.duration / narrationWords.length;
  const subtitleWords = narrationWords.map((word, i) => ({
    word: word.replace(/[.,!?;:]/g, ""),
    start: sceneStartTime + i * wordDuration,
    end: sceneStartTime + (i + 1) * wordDuration,
  }));
  
  return (
    <div className={cn("shorts-explainer absolute inset-0 flex flex-col", metadata.aspectRatio === "9:16" ? "h-screen" : "")} style={{ width, height }}>
      {/* Background */}
      <div 
        className="absolute inset-0"
        style={{
          background: currentScene.background.type === "gradient" 
            ? `linear-gradient(135deg, ${currentScene.background.colors?.join(", ") || "var(--brand-background), var(--brand-primary)"})`
            : currentScene.background.type === "solid"
            ? currentScene.background.colors?.[0] || "var(--brand-background)"
            : "var(--brand-background)",
        }}
      />
      
      {/* Character */}
      <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-20">
        <svg width={metadata.width * 0.6} height={metadata.height * 0.5} viewBox="-100 -150 200 300">
          <CharacterComponent
            character={currentScene.character}
            frame={frame}
            fps={fps}
            isTalking={true}
            audioAmplitude={0.5}
            scale={metadata.aspectRatio === "9:16" ? 1.2 : 1}
          />
        </svg>
      </div>
      
      {/* Kinetic Typography / Subtitles */}
      <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 w-11/12 z-30 text-center">
        <KineticTypography words={subtitleWords} currentTime={currentTime} />
      </div>
      
      {/* Visual Elements */}
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-full px-8 z-10 flex flex-wrap justify-center gap-4">
        {currentScene.visuals.map((visual, i) => (
          <SceneTransition key={i} type={currentScene.transition.type} progress={clampedProgress}>
            <VisualElementRenderer
              element={visual}
              frame={frame}
              fps={fps}
              sceneStartFrame={Math.round(sceneStartTime * fps)}
            />
          </SceneTransition>
        ))}
      </div>
      
      {/* Audio */}
      <Audio src={metadata.audioFile} />
    </div>
  );
};

export default ShortsExplainer;