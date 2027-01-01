// animate-skills/kit/core.js (MIT)
const clamp = (x:number, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const EZ = {
  o2: (t:number) => 1 - (1 - clamp(t)) ** 2,
  o3: (t:number) => 1 - (1 - clamp(t)) ** 3,
  i2: (t:number) => clamp(t) ** 2,
  i3: (t:number) => clamp(t) ** 3,
  io: (t:number) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2; },
  back: (t:number) => { t = clamp(t) - 1; return 1 + 2.70158 * t * t * t + 1.70158 * t * t; },
};
