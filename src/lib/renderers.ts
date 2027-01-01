/**
 * Cermin dari youtube-autopilot/src/renderers.json — sumber kebenaran tunggal
 * tentang style mana yang punya renderer adegan khusus.
 *
 * Kesamaan kedua berkas dijaga oleh tests/test_renderers.py di repo youtube-autopilot.
 * Jangan menambah entri di sini sebelum renderernya benar-benar ada dan lulus uji render.
 */
export const SUPPORTED: ReadonlyArray<{pack: string; style: string}> = [
  {pack: "Autopilot", style: "cartoon-story"},
  {pack: "Lemo-Opuscar", style: "blueprint"},
];

/** Gaya bebas: dirender oleh Explainer generik, bukan komposisi adegan khusus. */
export const FREEFORM_STYLE = "custom";

export type Skill = {pack: string; style: string} | undefined;

export function isSupported(skill: Skill): boolean {
  if (!skill) return true; // tanpa style: renderer bawaan memang berlaku
  if (skill.style === FREEFORM_STYLE) return true;
  return SUPPORTED.some((s) => s.pack === skill.pack && s.style === skill.style);
}

export function hasSceneRenderer(skill: Skill, pack: string, style: string): boolean {
  return !!skill && skill.pack === pack && skill.style === style;
}
