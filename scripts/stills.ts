/** Render beberapa frame diam untuk cek visual cepat. Pakai: npx tsx scripts/stills.ts storyboard.json outDir [detikOffset=3] */
import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { enableTailwind } from "@remotion/tailwind";
import { StoryboardSchema } from "../src/types/storyboard";

(async () => {
  const [input, outDir = "out/stills", offset = "3"] = process.argv.slice(2);
  const sb = StoryboardSchema.parse(JSON.parse(fs.readFileSync(input, "utf-8")));
  fs.mkdirSync(outDir, { recursive: true });
  const serveUrl = await bundle({
    entryPoint: path.resolve("src/index.ts"),
    webpackOverride: (c) => {
      const tw = enableTailwind(c);
      return { ...tw, resolve: { ...tw.resolve, alias: { ...(tw.resolve?.alias ?? {}), "@": path.resolve("src") } } };
    },
  });
  const id = sb.metadata.format === "shorts" ? "ShortsExplainer" : "LongExplainer";
  const inputProps = sb as unknown as Record<string, unknown>;
  const comp = await selectComposition({ serveUrl, id, inputProps });
  for (const [i, s] of sb.scenes.entries()) {
    const frame = Math.round((s.audioStart + Number(offset)) * comp.fps);
    await renderStill({ composition: comp, serveUrl, output: path.join(outDir, `s${i}.png`), frame, inputProps });
    console.log("still", i);
  }
})().catch((e) => { console.error(e); process.exit(1); });
