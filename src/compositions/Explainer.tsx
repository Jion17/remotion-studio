import React from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, Sequence, staticFile, useCurrentFrame, useVideoConfig, spring } from "remotion";
import { FREDOKA_DATA_URI } from "@/lib/fontData";
import type { Scene, Storyboard } from "@/types/storyboard";
import { CharacterComponent, CHARACTER_VIEWBOX, CHARACTER_ASPECT } from "@/components/Character";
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
      {scene.background.type === "particle" &&
        Array.from({ length: 14 }).map((_, i) => {
          const x = (i * 137) % 100;
          const y = (((i * 61) % 100) + (frame / fps) * (6 + (i % 5) * 2)) % 110;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `${x}%`,
                top: `${110 - y}%`,
                width: 14 + (i % 4) * 8,
                height: 14 + (i % 4) * 8,
                borderRadius: "50%",
                background: "var(--brand-accent)",
                opacity: 0.14,
              }}
            />
          );
        })}
    </AbsoluteFill>
  );
};

const SceneView: React.FC<{ scene: Scene; layout: Layout; scale: number }> = ({ scene, layout, scale }) => {
  const frame = useCurrentFrame(); // lokal terhadap Sequence
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const talking = t >= 0.05 && t <= scene.audioEnd - scene.audioStart + 0.1;
  const intro = spring({ frame, fps, config: { damping: 200 }, durationInFrames: Math.round(scene.transition.duration * fps) || 1 });
  const portrait = layout === "portrait";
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
            top: portrait ? 130 : 90,
            height: portrait ? height * 0.34 : height * 0.5,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "center",
            alignContent: "center",
            gap: 30 * unit,
          }}
        >
          {scene.visuals.map((v, i) => (
            <VisualElementRenderer key={i} element={v} frame={frame} fps={fps} delayFrames={Math.round(0.25 * fps) + i * 9} unit={scene.visuals.length > 2 ? unit * 0.7 : unit} />
          ))}
        </div>

        {/* Karakter */}
        <svg
          viewBox={CHARACTER_VIEWBOX}
          width={charW}
          height={charH}
          style={{ position: "absolute", left: width * charX - charW / 2, bottom: portrait ? height * 0.1 : 30, overflow: "visible" }}
        >
          <CharacterComponent character={scene.character} frame={frame} fps={fps} isTalking={talking} audioAmplitude={0.5} scale={scale} />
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
          <KineticTypography words={getWords(scene)} frame={frame} fps={fps} fontSize={portrait ? 74 : 60} maxWords={portrait ? 3 : 5} />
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
          <SceneView scene={s} layout={layout} scale={1} />
        </Sequence>
      ))}
      <Audio src={audioSrc(metadata.audioFile)} />
    </AbsoluteFill>
  );
};
