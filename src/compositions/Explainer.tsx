import {motionAt} from "../templates/motion";
import {BlueprintScene} from "./Blueprint";
import {itemTimes} from "../components/diagram/timing";
import React from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, Sequence, staticFile, useCurrentFrame, useVideoConfig, spring } from "remotion";
import { FREDOKA_DATA_URI } from "@/lib/fontData";
import type { Scene, Storyboard } from "@/types/storyboard";
import { CharacterComponent, CHARACTER_VIEWBOX, CHARACTER_ASPECT } from "@/components/Character";
import { DiagramRenderer, isDiagram } from "@/components/diagram/DiagramRenderer";
import { KineticTypography, SceneTransition, VisualElementRenderer, type TimedWord } from "@/components/SceneElements";

const fontFamily = "Fredoka, system-ui, sans-serif";

/** Muat font tertanam (data URI) di dalam komponen: pola resmi Remotion, dengan batas waktu pengaman. */
function useFredoka() {
  const [handle] = React.useState(() => delayRender("Memuat font Fredoka"));
  React.useEffect(() => {
    const safety = setTimeout(() => continueRender(handle), 6000);
    new FontFace("Fredoka", `url(${FREDOKA_DATA_URI})`, { weight: "300 700" })
      .load()
      .then((f) => document.fonts.add(f))
      .catch((e) => console.warn("Font gagal dimuat", e))
      .finally(() => {
        clearTimeout(safety);
        continueRender(handle);
      });
    return () => clearTimeout(safety);
  }, [handle]);
}

export type Layout = "portrait" | "landscape";

const cssVars = (b: Storyboard["metadata"]["brandColors"]) =>
  ({
    "--brand-primary": b.primary,
    "--brand-secondary": b.secondary,
    "--brand-accent": b.accent,
    "--brand-background": b.background,
    "--brand-text": b.text,
  }) as React.CSSProperties;

/** Timing kata: pakai data TTS (words) bila ada, kalau tidak bagi rata menurut panjang kata. */
export function getWords(scene: Scene): TimedWord[] {
  if (scene.words?.length) return scene.words;
  const tokens = scene.narration.split(/\s+/).filter(Boolean);
  if (!tokens.length) return [];
  const total = Math.max(0.5, scene.audioEnd - scene.audioStart);
  const weights = tokens.map((t) => t.length + 2);
  const sum = weights.reduce((a, b) => a + b, 0);
  let acc = 0;
  return tokens.map((word, i) => {
    const start = (acc / sum) * total;
    acc += weights[i];
    return { word, start, end: (acc / sum) * total };
  });
}

const audioSrc = (f: string) => (/^https?:\/\//.test(f) ? f : staticFile(f));

const Background: React.FC<{ scene: Scene; frame: number; fps: number }> = ({ scene, frame, fps }) => {
  const c = scene.background.colors;
  const bg =
    scene.background.type === "solid"
      ? c?.[0] ?? "var(--brand-background)"
      : `linear-gradient(${135 + Math.sin(frame / fps / 4) * 25}deg, ${c?.join(", ") || "var(--brand-background), var(--brand-primary)"})`;
  return (
    <AbsoluteFill style={{ background: bg }}>
      {Array.from({ length: 9 }).map((_, i) => {
        const t = frame / fps;
        const size = 90 + ((i * 53) % 150);
        const x = (i * 211) % 100;
        const y = (i * 137) % 100;
        const shape = i % 3;
        return (
          <div
            key={i}
            style={{
              position: "absolute", left: `${x}%`, top: `${y}%`, width: size, height: size,
              borderRadius: shape === 0 ? "50%" : shape === 1 ? "28%" : 0,
              background: i % 2 ? "var(--brand-accent)" : "var(--brand-text)",
              opacity: 0.07, transform: `translate(${Math.sin(t * 0.5 + i) * 40}px, ${Math.cos(t * 0.4 + i * 2) * 50}px) rotate(${t * (10 + i * 3) * (i % 2 ? 1 : -1)}deg)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const SceneView: React.FC<{ scene: Scene; layout: Layout; scale: number; mascot: Storyboard["metadata"]["mascot"]; skill: Storyboard["metadata"]["visualSkill"] }> = ({ scene, layout, scale, skill, mascot }) => {
  const frame = useCurrentFrame(); // lokal terhadap Sequence
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const talking = t >= 0.05 && t <= scene.audioEnd - scene.audioStart + 0.1;
  const intro = spring({ frame, fps, config: { damping: 200 }, durationInFrames: Math.round(scene.transition.duration * fps) || 1 });
  const portrait = layout === "portrait";
  const diagram = scene.visuals.find(isDiagram);
  const words = getWords(scene);
  const speechEnd = Math.max(1.5, scene.audioEnd - scene.audioStart);
  const cues = diagram ? itemTimes(diagram.items ?? [], words, speechEnd) : words.filter((_,i)=>i%4===0).map(w=>w.start);
  const cue = cues.reduce((latest,c)=>c<=t?c:latest,0);
  const motion = motionAt(skill, t, scene.duration, cue);
  const unit = portrait ? 1 : 0.8;

  const charH = portrait ? height * 0.36 : height * 0.82;
  const charW = charH * CHARACTER_ASPECT;
  const charX = scene.character.position === "left" ? 0.2 : scene.character.position === "right" ? 0.8 : portrait ? 0.5 : 0.22;

  return (
    <AbsoluteFill>
      <Background scene={scene} frame={frame} fps={fps} />
      <SceneTransition type={scene.transition.type} progress={intro}>
        {/* Infografis */}
        <div
          style={{
            position: "absolute",
            left: portrait ? 60 : width * 0.44,
            right: portrait ? 60 : 60,
            top: portrait ? 110 : 70,
            height: portrait ? height * (diagram ? 0.44 : 0.34) : height * 0.62,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "center",
            alignContent: "center",
            gap: 30 * unit,
            ...motion?.visual,
          }}
        >
          {diagram ? (
            <DiagramRenderer skill={skill} element={diagram} words={words} speechEnd={speechEnd} frame={frame} fps={fps} unit={unit} vertical={portrait} />
          ) : (
            scene.visuals.map((v, i) => (
              <VisualElementRenderer key={i} element={v} frame={frame} fps={fps} delayFrames={Math.round(0.25 * fps) + i * 9} unit={scene.visuals.length > 2 ? unit * 0.7 : unit} />
            ))
          )}
        </div>

        {/* The channel mascot stays visible for every motion pack. */}
        <svg
          viewBox={CHARACTER_VIEWBOX}
          width={charW}
          height={charH}
          style={{ position: "absolute", left: width * charX - charW / 2, bottom: portrait ? height * 0.1 : 30, overflow: "visible" }}
        >
          <CharacterComponent mascot={mascot} motion={motion} character={scene.character} frame={frame} fps={fps} isTalking={talking} audioAmplitude={0.5} scale={scale} />
        </svg>

        {/* Subtitle */}
        <div
          style={{
            position: "absolute",
            left: portrait ? 50 : width * 0.44,
            right: 50,
            bottom: portrait ? height * 0.045 : 60,
            minHeight: portrait ? 220 : 160,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
          }}
        >
          <KineticTypography words={words} frame={frame} fps={fps} fontSize={portrait ? 74 : 60} maxWords={portrait ? 3 : 5} />
        </div>
      </SceneTransition>
    </AbsoluteFill>
  );
};

export const Explainer: React.FC<Storyboard & { layout: Layout }> = ({ metadata, scenes, layout }) => {
  useFredoka();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ ...cssVars(metadata.brandColors), fontFamily, color: "var(--brand-text)" }}>
      {scenes.map((s) => (
        <Sequence key={s.id} from={Math.round(s.audioStart * fps)} durationInFrames={Math.max(1, Math.round(s.duration * fps))}>
          {metadata.visualSkill?.pack==="Lemo-Opuscar" && metadata.visualSkill.style==="blueprint" ? <BlueprintScene scene={s} mascot={metadata.mascot} /> : <SceneView scene={s} layout={layout} scale={1} mascot={metadata.mascot} skill={metadata.visualSkill} />}
        </Sequence>
      ))}
      <Audio src={audioSrc(metadata.audioFile)} />
    </AbsoluteFill>
  );
};
