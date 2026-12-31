"use client";

import React from "react";
import { useVideoConfig, useCurrentFrame, Audio } from "remotion";
import { Storyboard, Scene } from "@/types/storyboard";
import { CharacterComponent } from "@/components/Character";
import { KineticTypography, VisualElementRenderer, SceneTransition } from "@/components/SceneElements";
import { cn } from "@/lib/utils";

interface LongExplainerProps {
  storyboard: Storyboard;
}

export const LongExplainer: React.FC<LongExplainerProps> = ({ storyboard }) => {
  const { metadata, scenes } = storyboard;
  const { width, height, fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const currentTime = frame / fps;
  
  // Find current scene
  let currentScene: Scene | null = null;
  let sceneStartTime = 0;
  
  for (let i = 0; i < scenes.length; i++) {
    const scene = scenes[i];
    if (currentTime >= scene.audioStart && currentTime < scene.audioEnd) {
      currentScene = scene;
      sceneStartTime = scene.audioStart;
      break;
    }
    if (i === scenes.length - 1 && currentTime >= scene.audioEnd) {
      currentScene = scene;
      sceneStartTime = scene.audioStart;
    }
  }
  
  if (!currentScene) {
    return <div className="absolute inset-0 bg-black" />;
  }
  
  const sceneProgress = (currentTime - sceneStartTime) / currentScene.duration;
  const clampedProgress = Math.max(0, Math.min(1, sceneProgress));
  
  // Parse subtitle words
  const narrationWords = currentScene.narration.split(/\s+/).filter(w => w.length > 0);
  const wordDuration = currentScene.duration / narrationWords.length;
  const subtitleWords = narrationWords.map((word, i) => ({
    word: word.replace(/[.,!?;:]/g, ""),
    start: sceneStartTime + i * wordDuration,
    end: sceneStartTime + (i + 1) * wordDuration,
  }));
  
  return (
    <div className={cn("long-explainer absolute inset-0 flex", metadata.aspectRatio === "16:9" ? "w-screen h-screen" : "")} style={{ width, height }}>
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
      
      {/* Left side: Character */}
      <div className="absolute left-8 top-1/2 -translate-y-1/2 w-1/3 z-20">
        <svg width={width * 0.3} height={height * 0.6} viewBox="-100 -150 200 300">
          <CharacterComponent
            character={currentScene.character}
            frame={frame}
            fps={fps}
            isTalking={true}
            audioAmplitude={0.5}
            scale={1}
          />
        </svg>
      </div>
      
      {/* Right side: Content */}
      <div className="absolute right-8 top-1/2 -translate-y-1/2 w-2/3 z-10 flex flex-col items-center justify-center gap-8">
        {/* Title/Topic */}
        <h1 className="text-4xl md:text-6xl font-bold text-center text-white max-w-2xl leading-tight">
          {metadata.title}
        </h1>
        
        {/* Kinetic Typography */}
        <div className="w-full max-w-3xl text-center">
          <KineticTypography words={subtitleWords} currentTime={currentTime} />
        </div>
        
        {/* Visual Elements Grid */}
        <div className="w-full max-w-3xl grid grid-cols-2 md:grid-cols-3 gap-6">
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
      </div>
      
      {/* Audio */}
      <Audio src={metadata.audioFile} />
    </div>
  );
};

export default LongExplainer;