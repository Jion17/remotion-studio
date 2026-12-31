/**
 * Render storyboard.json -> mp4.
 * Pakai: npx tsx scripts/render.ts storyboard.json out/final.mp4 [--frames=0-59]
 */
import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { enableTailwind } from "@remotion/tailwind";
import { StoryboardSchema } from "../src/types/storyboard";

async function main() {
  const [inputPath = "storyboard.json", outPath = "out/final.mp4", ...rest] = process.argv.slice(2);
  const framesArg = rest.find((a) => a.startsWith("--frames="))?.split("=")[1];

  const storyboard = StoryboardSchema.parse(JSON.parse(fs.readFileSync(inputPath, "utf-8")));
  const compositionId = storyboard.metadata.format === "shorts" ? "ShortsExplainer" : "LongExplainer";
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  console.log(`Bundling... (${compositionId}, ${storyboard.scenes.length} scene)`);
  const serveUrl = await bundle({
    entryPoint: path.resolve("src/index.ts"),
    webpackOverride: (config) => {
      const tw = enableTailwind(config);
      return { ...tw, resolve: { ...tw.resolve, alias: { ...(tw.resolve?.alias ?? {}), "@": path.resolve("src") } } };
    },
  });

  const inputProps = storyboard as unknown as Record<string, unknown>;
  const composition = await selectComposition({ serveUrl, id: compositionId, inputProps });
  console.log(`Render ${composition.width}x${composition.height} @${composition.fps}fps, ${composition.durationInFrames} frame`);

  let lastPct = -1;
  await renderMedia({
    composition,
    serveUrl,
    codec: "h264",
    crf: 23,
    outputLocation: outPath,
    inputProps,
    concurrency: Number(process.env.RENDER_CONCURRENCY || 2),
    frameRange: framesArg ? (framesArg.split("-").map(Number) as [number, number]) : undefined,
    onProgress: ({ progress }) => {
      const pct = Math.floor(progress * 100);
      if (pct % 10 === 0 && pct !== lastPct) {
        lastPct = pct;
        console.log(`  ${pct}%`);
      }
    },
  });
  console.log(`Selesai: ${outPath} (${(fs.statSync(outPath).size / 1e6).toFixed(1)} MB)`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
