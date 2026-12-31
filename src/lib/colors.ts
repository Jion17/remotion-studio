/**
 * Brand Color Presets
 * Easy to swap per channel - just change the import in Root.tsx
 */

export const brandPresets = {
  default: {
    primary: "#2563EB",      // Blue-600
    secondary: "#7C3AED",    // Violet-600
    accent: "#F59E0B",       // Amber-500
    background: "#0F172A",   // Slate-950
    text: "#F8FAFC",         // Slate-50
    textMuted: "#94A3B8",    // Slate-400
  },
  tech: {
    primary: "#06B6D4",      // Cyan-500
    secondary: "#3B82F6",    // Blue-500
    accent: "#22D3EE",       // Cyan-400
    background: "#082F49",   // Cyan-950
    text: "#F0FDFA",         // Cyan-50
    textMuted: "#67E8F9",    // Cyan-300
  },
  education: {
    primary: "#10B981",      // Emerald-500
    secondary: "#059669",    // Emerald-600
    accent: "#F59E0B",       // Amber-500
    background: "#064E3B",   // Emerald-950
    text: "#ECFDF5",         // Emerald-50
    textMuted: "#6EE7B7",    // Emerald-300
  },
  finance: {
    primary: "#84CC16",      // Lime-500
    secondary: "#65A30D",    // Lime-600
    accent: "#EAB308",       // Yellow-500
    background: "#365314",   // Lime-950
    text: "#F7FEE7",         // Lime-50
    textMuted: "#BEF264",    // Lime-300
  },
  creative: {
    primary: "#EC4899",      // Pink-500
    secondary: "#D946EF",    // Fuchsia-500
    accent: "#F97316",       // Orange-500
    background: "#831843",   // Pink-950
    text: "#FDF2F8",         // Pink-50
    textMuted: "#F9A8D4",    // Pink-300
  },
} as const;

export type BrandPresetKey = keyof typeof brandPresets;

export function getBrandPreset(key: BrandPresetKey = "default") {
  return brandPresets[key];
}

/**
 * Generate CSS custom properties from brand preset
 */
export function generateCSSVariables(preset: typeof brandPresets.default): string {
  return `
    --brand-primary: ${preset.primary};
    --brand-secondary: ${preset.secondary};
    --brand-accent: ${preset.accent};
    --brand-background: ${preset.background};
    --brand-text: ${preset.text};
    --brand-text-muted: ${preset.textMuted};
  `.trim();
}

/**
 * Interpolate between two hex colors
 */
export function interpolateColor(color1: string, color2: string, factor: number): string {
  const hex = (color: string) => color.replace("#", "");
  const r1 = parseInt(hex(color1).slice(0, 2), 16);
  const g1 = parseInt(hex(color1).slice(2, 4), 16);
  const b1 = parseInt(hex(color1).slice(4, 6), 16);
  const r2 = parseInt(hex(color2).slice(0, 2), 16);
  const g2 = parseInt(hex(color2).slice(2, 4), 16);
  const b2 = parseInt(hex(color2).slice(4, 6), 16);
  const r = Math.round(r1 + (r2 - r1) * factor);
  const g = Math.round(g1 + (g2 - g1) * factor);
  const b = Math.round(b1 + (b2 - b1) * factor);
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}