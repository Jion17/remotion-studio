// claude-animation-skills, stick-figure engine/web/lib.js, scalar keyframes.
const clamp = (v:number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a:number, b:number, t:number) => a + (b - a) * t;
const inv = (a:number, b:number, v:number) => clamp((v - a) / (b - a));
const ease = (t:number) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeOut = (t:number) => 1 - Math.pow(1 - t, 3);
const easeIn = (t:number) => t * t * t;
export const backOut = (t:number) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const elastic = (t:number) => t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * (2 * Math.PI) / 3) + 1;
const TAU = Math.PI * 2;

// keyframes: [[t, v], ...] (v number or array), easing per segment
export function kf(t:number, keys:[number,number,((x:number)=>number)?][], fn = ease) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
    if (t <= t1) {
      const e = (keys[i + 1][2] || fn)(inv(t0, t1, t));

      return lerp(v0, v1, e);
    }
  }
  return keys[keys.length - 1][1];
}
