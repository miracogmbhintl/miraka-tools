export interface Rgb { r: number; g: number; b: number }
export interface Oklch { l: number; c: number; h: number }

/** Accepts "#abc", "abc", "#aabbcc" or "aabbcc"; returns "#AABBCC" or null. */
export function normalizeHex(input: string): string | null {
  const s = input.trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(s)) return ('#' + [...s].map((x) => x + x).join('')).toUpperCase();
  return /^[0-9a-f]{6}$/i.test(s) ? ('#' + s).toUpperCase() : null;
}

export function hexToRgb(hex: string): Rgb {
  const n = parseInt((normalizeHex(hex) ?? '#000000').slice(1), 16);
  return { r: n >> 16, g: (n >> 8) & 255, b: n & 255 };
}

export function rgbToHex({ r, g, b }: Rgb): string {
  const part = (v: number) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0');
  return ('#' + part(r) + part(g) + part(b)).toUpperCase();
}

export function rgbToHsl({ r, g, b }: Rgb) {
  const [R, G, B] = [r / 255, g / 255, b / 255];
  const max = Math.max(R, G, B), min = Math.min(R, G, B), d = max - min, l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (d) h = max === R ? ((G - B) / d + 6) % 6 : max === G ? (B - R) / d + 2 : (R - G) / d + 4;
  return { h: Math.round(h * 60) % 360, s: Math.round(s * 100), l: Math.round(l * 100) };
}

const toLinear = (v: number) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const fromLinear = (v: number) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

export function rgbToOklab({ r, g, b }: Rgb): [number, number, number] {
  const [R, G, B] = [toLinear(r), toLinear(g), toLinear(b)];
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function oklabToLinear(L: number, a: number, b: number): [number, number, number] {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

export function oklabToHex(L: number, a: number, b: number): string {
  const [r, g, bl] = oklabToLinear(L, a, b).map((v) => fromLinear(Math.max(0, Math.min(1, v))));
  return rgbToHex({ r, g, b: bl });
}

export function hexToOklch(hex: string): Oklch {
  const [l, a, b] = rgbToOklab(hexToRgb(hex));
  return { l, c: Math.hypot(a, b), h: ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360 };
}

/** Lowers chroma until the color fits sRGB, so hue and lightness stay true. */
export function oklchToHex({ l, c, h }: Oklch): string {
  const rad = (h * Math.PI) / 180;
  const fits = (ch: number) => oklabToLinear(l, ch * Math.cos(rad), ch * Math.sin(rad)).every((v) => v >= -0.0005 && v <= 1.0005);
  let lo = 0, hi = c;
  if (fits(c)) lo = c;
  else for (let i = 0; i < 18; i++) { const mid = (lo + hi) / 2; if (fits(mid)) lo = mid; else hi = mid; }
  return oklabToHex(l, lo * Math.cos(rad), lo * Math.sin(rad));
}

const STEPS: [number, number][] = [[50, 0.975], [100, 0.94], [200, 0.88], [300, 0.8], [400, 0.72], [500, 0.64], [600, 0.55], [700, 0.46], [800, 0.37], [900, 0.28]];

/** Ten even lightness steps. The chosen color itself replaces the step closest to it. */
export function buildScale(hex: string): { step: number; hex: string; base: boolean }[] {
  const base = hexToOklch(hex);
  const nearest = STEPS.reduce((best, s) => (Math.abs(s[1] - base.l) < Math.abs(best[1] - base.l) ? s : best))[0];
  return STEPS.map(([step, l]) => ({
    step,
    base: step === nearest,
    hex: step === nearest ? normalizeHex(hex)! : oklchToHex({ l, c: base.c * Math.min(1, 1.15 - Math.abs(l - 0.64) * 1.6), h: base.h }),
  }));
}

export function harmonies(hex: string) {
  const base = hexToOklch(hex);
  const turn = (d: number) => oklchToHex({ ...base, h: (base.h + d + 360) % 360 });
  return [
    { name: 'Complementary', colors: [hex, turn(180)] },
    { name: 'Analogous', colors: [turn(-30), hex, turn(30)] },
    { name: 'Triadic', colors: [hex, turn(120), turn(240)] },
  ];
}

export function contrast(a: string, b: string): number {
  const lum = (hex: string) => { const { r, g, b: bl } = hexToRgb(hex); return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(bl); };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

/** Main colors of an RGBA pixel buffer: k-means in OKLab, sorted by share of the image. */
export function extractPalette(data: Uint8ClampedArray, count = 6): { hex: string; share: number }[] {
  const points: [number, number, number][] = [];
  for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 127) points.push(rgbToOklab({ r: data[i], g: data[i + 1], b: data[i + 2] }));
  if (!points.length) return [];
  const dist = (p: number[], q: number[]) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2;
  // Farthest-point start makes the result repeatable and keeps small accent colors.
  const mean = [0, 1, 2].map((k) => points.reduce((s, p) => s + p[k], 0) / points.length);
  const centers: number[][] = [points.reduce((best, p) => (dist(p, mean) < dist(best, mean) ? p : best))];
  while (centers.length < count) {
    let far = points[0], max = -1;
    for (const p of points) { const d = Math.min(...centers.map((c) => dist(p, c))); if (d > max) { max = d; far = p; } }
    if (max < 0.0004) break;
    centers.push([...far]);
  }
  let sizes: number[] = [];
  for (let round = 0; round < 12; round++) {
    const sums = centers.map(() => [0, 0, 0, 0]);
    for (const p of points) {
      let k = 0, min = Infinity;
      centers.forEach((c, i) => { const d = dist(p, c); if (d < min) { min = d; k = i; } });
      const s = sums[k]; s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; s[3]++;
    }
    sums.forEach((s, i) => { if (s[3]) centers[i] = [s[0] / s[3], s[1] / s[3], s[2] / s[3]]; });
    sizes = sums.map((s) => s[3]);
  }
  return centers.map((c, i) => ({ hex: oklabToHex(c[0], c[1], c[2]), share: sizes[i] / points.length }))
    .filter((c) => c.share >= 0.005).sort((a, b) => b.share - a.share);
}
