/**
 * Upload final.mp4 ke Supabase Storage (bucket "videos") dan update tabel video_renders.
 * Pakai: npx tsx scripts/finalize.ts out/final.mp4 completed|failed
 * Env: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, RENDER_ID (opsional), GITHUB_RUN_URL (opsional)
 */
import fs from "node:fs";

const [file, status = "completed"] = process.argv.slice(2);
const url = (process.env.SUPABASE_URL || "").replace(/\/$/, "");
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const renderId = process.env.RENDER_ID;

if (!url || !key) {
  console.error("SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY belum di-set");
  process.exit(1);
}
const auth = { apikey: key, Authorization: `Bearer ${key}` };

async function patchRender(fields: Record<string, unknown>) {
  if (!renderId) return console.log("RENDER_ID kosong, lewati update video_renders");
  const r = await fetch(`${url}/rest/v1/video_renders?id=eq.${renderId}`, {
    method: "PATCH",
    headers: { ...auth, "Content-Type": "application/json" },
    body: JSON.stringify({ ...fields, github_run_url: process.env.GITHUB_RUN_URL ?? null }),
  });
  if (!r.ok) throw new Error(`Update video_renders gagal: ${r.status} ${await r.text()}`);
}

async function main() {
  if (status === "failed" || !file) {
    await patchRender({ status: "failed", error_message: "Render gagal, lihat log GitHub Actions", completed_at: new Date().toISOString() });
    return;
  }
  const body = fs.readFileSync(file);
  const objectPath = `renders/${renderId ?? Date.now()}.mp4`;
  const up = await fetch(`${url}/storage/v1/object/videos/${objectPath}`, {
    method: "POST",
    headers: { ...auth, "Content-Type": "video/mp4", "x-upsert": "true" },
    body,
  });
  if (!up.ok) throw new Error(`Upload gagal: ${up.status} ${await up.text()}`);
  const videoUrl = `${url}/storage/v1/object/public/videos/${objectPath}`;
  console.log("Video:", videoUrl);
  await patchRender({
    status: "completed",
    video_url: videoUrl,
    file_size_bytes: body.length,
    completed_at: new Date().toISOString(),
  });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
