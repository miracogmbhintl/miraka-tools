/** Rules of the two holiday games, without any drawing, so they can be tested and played by agents. */
import { STAGE_H } from './arcade';
type Rng = () => number;

/* ---------- Gift Catch: four weeks of Advent, catch parcels, avoid icicles ---------- */
export const COLS = 7;
export const WEEKS = 4;
export const CATCH_TOP = 228, CATCH_END = 264;
const ROW_GAP = 88, ITEM_H = 24;
export const weekGoal = (week: number) => 8 + week * 3;
export const fallSpeed = (week: number) => 92 + week * 26;
export interface Item { col: number; y: number; kind: 'gift' | 'ice' | 'bonus' }
export interface Catch { state: 'ready' | 'running' | 'paused' | 'over' | 'cleared' | 'won'; week: number; col: number; pos: number; lives: number; gifts: number; score: number; safe: number; gap: number; last: number; time: number; items: Item[]; found: boolean; bonusSent: boolean }
export const newCatch = (week = 0, state: Catch['state'] = 'ready', score = 0): Catch => ({ state, week, col: 3, pos: 3, lives: 3, gifts: 0, score, safe: 0, gap: 0, last: 3, time: 0, items: [], found: false, bonusSent: false });
export const moveTo = (g: Catch, col: number) => { if (g.state === 'running') g.col = Math.max(0, Math.min(COLS - 1, col)); };

export function stepCatch(g: Catch, dt: number, rng: Rng = Math.random) {
  if (g.state !== 'running') return;
  const dy = fallSpeed(g.week) * dt, want = g.col - g.pos, move = dt * 10;
  g.time += dt; g.safe = Math.max(0, g.safe - dt);
  g.pos = Math.abs(want) <= move ? g.col : g.pos + Math.sign(want) * move;
  for (const i of g.items) i.y += dy;
  g.gap -= dy;
  if (g.gap <= 0) {
    // The next parcel is at most two columns away, and its column never holds an icicle.
    const near = Array.from({ length: COLS }, (_, i) => i).filter((i) => i !== g.last && Math.abs(i - g.last) <= 2);
    const col = near[Math.floor(rng() * near.length)], others = Array.from({ length: COLS }, (_, i) => i).filter((i) => i !== col);
    for (let n = Math.min(4, Math.floor(rng() * 2) + 1 + g.week); n > 0; n--) g.items.push({ col: others.splice(Math.floor(rng() * others.length), 1)[0], y: -ITEM_H, kind: 'ice' });
    const bonus = !g.found && !g.bonusSent && g.week >= 2 && g.gifts >= 4;
    if (bonus) g.bonusSent = true;
    g.items.push({ col, y: -ITEM_H, kind: bonus ? 'bonus' : 'gift' });
    g.last = col; g.gap = ROW_GAP;
  }
  g.items = g.items.filter((i) => {
    if (i.y + ITEM_H < CATCH_TOP) return true;
    if (i.y > CATCH_END) return i.y < STAGE_H;
    const away = Math.abs(i.col - g.pos);
    // An icicle only counts at the moment it reaches the sledge. Afterwards it falls behind it.
    if (i.kind === 'ice') { if (i.y - dy + ITEM_H < CATCH_TOP && away < 0.45 && g.safe === 0) { g.lives--; g.safe = 1.2; return false; } return true; }
    if (away > 0.6) return true;
    if (i.kind === 'bonus') g.found = true; else { g.gifts++; g.score += 10 * (g.week + 1); }
    return false;
  });
  if (g.lives <= 0) g.state = 'over';
  else if (g.gifts >= weekGoal(g.week)) g.state = g.week === WEEKS - 1 ? 'won' : 'cleared';
}

/* ---------- Midnight on the Rhine: light every window before the new year ---------- */
export const LEVELS = [3, 3, 4, 4, 5, 5, 5, 5]; // windows per row and column
export interface House { level: number; moves: number; lit: boolean[]; par: number }
export const toggle = (lit: boolean[], size: number, at: number): boolean[] => {
  const r = Math.floor(at / size), c = at % size;
  return lit.map((on, i) => { const y = Math.floor(i / size), x = i % size; return Math.abs(y - r) + Math.abs(x - c) <= 1 ? !on : on; });
};
/** Starts from the finished house and presses windows, so every level can be solved in `par` moves or fewer. */
export function newHouse(level: number, rng: Rng = Math.random): House {
  const size = LEVELS[level], par = level + 2;
  for (;;) {
    const cells = Array.from({ length: size * size }, (_, i) => i);
    let lit: boolean[] = cells.map(() => true);
    for (let n = 0; n < par; n++) lit = toggle(lit, size, cells.splice(Math.floor(rng() * cells.length), 1)[0]);
    if (lit.some((x) => !x)) return { level, moves: 0, lit, par };
  }
}
/** Shortest solution, found by trying the first row and following it down. null if there is none. */
export function solveHouse(lit: boolean[], size: number): number[] | null {
  let best: number[] | null = null;
  for (let first = 0; first < 1 << size; first++) {
    let now = lit; const press: number[] = [];
    const hit = (i: number) => { now = toggle(now, size, i); press.push(i); };
    for (let c = 0; c < size; c++) if (first & (1 << c)) hit(c);
    for (let i = size; i < size * size; i++) if (!now[i - size]) hit(i);
    if (now.every(Boolean) && (!best || press.length < best.length)) best = press;
  }
  return best;
}
/** From 25 November to 10 January the holiday games stand at the top. */
export const isHoliday = (now = new Date()) => { const m = now.getUTCMonth(), d = now.getUTCDate(); return m === 11 || (m === 10 && d >= 25) || (m === 0 && d <= 10); };
