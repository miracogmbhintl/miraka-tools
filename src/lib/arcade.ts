/** Rules of the two arcade games, without any drawing, so they can be tested. The stage is always 300 units high; its width follows the screen. */
export const STAGE_H = 300;
type Rng = () => number;

/* ---------- Ampersand Run: five working days, getting faster ---------- */
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] as const;
export const DAY_POINTS = 400;
export const GROUND = 250;
export const RUNNER = { x: 46, w: 30, h: 38 };
const GRAVITY = 1900, JUMP = 640, SHORT_JUMP = 430;
export const OBSTACLES = { stack: { w: 34, h: 26 }, cup: { w: 24, h: 34 }, binders: { w: 46, h: 44 } } as const;
export type ObstacleKind = keyof typeof OBSTACLES;
export interface Run {
  state: 'ready' | 'running' | 'paused' | 'over'; y: number; vy: number; dist: number; score: number; day: number;
  obstacles: { x: number; kind: ObstacleKind }[]; gap: number; egg: { x: number; y: number } | null; eggSeen: number; found: boolean;
}
export const newRun = (state: Run['state'] = 'ready'): Run => ({ state, y: 0, vy: 0, dist: 0, score: 0, day: 0, obstacles: [], gap: 420, egg: null, eggSeen: 0, found: false });
export const runSpeed = (day: number, width: number) => (290 + day * 45) * Math.min(1, 0.62 + (0.38 * width) / 800);

export function jump(r: Run) { if (r.state === 'running' && r.y === 0) r.vy = JUMP; }
export function releaseJump(r: Run) { if (r.vy > SHORT_JUMP) r.vy = SHORT_JUMP; }

/** Moves the game on by dt seconds. Changes `r` in place. */
export function stepRun(r: Run, dt: number, width: number, rng: Rng = Math.random) {
  if (r.state !== 'running') return;
  const speed = runSpeed(r.day, width), dx = speed * dt;
  r.dist += dx;
  r.score = Math.floor(r.dist / 10);
  r.day = Math.min(DAYS.length - 1, Math.floor(r.score / DAY_POINTS));
  if (r.y > 0 || r.vy > 0) {
    r.y += r.vy * dt; r.vy -= GRAVITY * dt;
    if (r.y <= 0) { r.y = 0; r.vy = 0; }
  }
  for (const o of r.obstacles) o.x -= dx;
  r.obstacles = r.obstacles.filter((o) => o.x > -60);
  if (r.egg) { r.egg.x -= dx; if (r.egg.x < -40) r.egg = null; }

  r.gap -= dx;
  if (r.gap <= 0) {
    // The hidden envelope floats by once per day from Wednesday on, in a stretch without obstacles.
    if (!r.found && r.day >= 2 && r.eggSeen < r.day && r.score % DAY_POINTS > 120) { r.egg = { x: width + 20, y: 98 }; r.eggSeen = r.day; r.gap = speed * 1.5; }
    else {
      const kinds: ObstacleKind[] = r.day === 0 ? ['stack', 'cup'] : ['stack', 'cup', 'binders'];
      r.obstacles.push({ x: width + 20, kind: kinds[Math.floor(rng() * kinds.length)] });
      r.gap = speed * (1 + rng() * 0.9);
    }
  }
  // Hit boxes are a little smaller than the drawing, so near misses count as misses.
  const left = RUNNER.x + 5, right = RUNNER.x + RUNNER.w - 5;
  if (r.egg && r.egg.x < right && r.egg.x + 28 > left && r.y + RUNNER.h > r.egg.y && r.y < r.egg.y + 20) { r.egg = null; r.found = true; }
  for (const o of r.obstacles) {
    const s = OBSTACLES[o.kind];
    if (o.x + 4 < right && o.x + s.w - 4 > left && r.y < s.h - 4) { r.state = 'over'; return; }
  }
}

/* ---------- City Courier: five tours, collect the parcels, avoid the traffic ---------- */
export const TOURS = 5;
export const LANES = 4;
export const LANE_H = 60;
export const ROAD_Y = 30;
export const VAN = { x: 40, w: 62, h: 34 };
export const CAR_W = 58;
export const tourGoal = (tour: number) => 6 + tour * 2;
export const tourSpeed = (tour: number, width: number) => (220 + tour * 38) * Math.min(1, 0.66 + (0.34 * width) / 800);
export interface Drive {
  state: 'ready' | 'running' | 'paused' | 'over' | 'cleared' | 'won'; tour: number; lane: number; pos: number; lives: number; parcels: number; safe: number; dist: number;
  cars: { x: number; lane: number; tone: number }[]; goods: { x: number; lane: number; hidden: boolean }[]; gap: number; eggSent: boolean; found: boolean; lastFree: number;
}
export const newDrive = (tour = 0, state: Drive['state'] = 'ready'): Drive => ({ state, tour, lane: 1, pos: 1, lives: 3, parcels: 0, safe: 0, dist: 0, cars: [], goods: [], gap: 200, eggSent: false, found: false, lastFree: 1 });
export function steer(d: Drive, by: -1 | 1) { if (d.state === 'running') d.lane = Math.max(0, Math.min(LANES - 1, d.lane + by)); }

export function stepDrive(d: Drive, dt: number, width: number, rng: Rng = Math.random) {
  if (d.state !== 'running') return;
  const speed = tourSpeed(d.tour, width), dx = speed * dt;
  d.dist += dx; d.safe = Math.max(0, d.safe - dt);
  const want = d.lane - d.pos, move = dt * 8;
  d.pos = Math.abs(want) <= move ? d.lane : d.pos + Math.sign(want) * move;
  for (const c of d.cars) c.x -= dx;
  for (const g of d.goods) g.x -= dx;
  d.cars = d.cars.filter((c) => c.x > -CAR_W - 20);
  d.goods = d.goods.filter((g) => g.x > -40);

  d.gap -= dx;
  if (d.gap <= 0) {
    // One lane always stays free, at most two lanes from the last one, so every row can be passed.
    const near = Array.from({ length: LANES }, (_, i) => i).filter((i) => Math.abs(i - d.lastFree) <= 2);
    const free = near[Math.floor(rng() * near.length)];
    const others = Array.from({ length: LANES }, (_, i) => i).filter((i) => i !== free);
    const count = 1 + Math.floor(rng() * Math.min(3, 1 + (d.tour + 1) / 2));
    while (others.length > count) others.splice(Math.floor(rng() * others.length), 1);
    d.cars.push(...others.map((lane) => ({ lane, x: width + 10 + rng() * 14, tone: Math.floor(rng() * 3) })));
    const hidden = !d.found && !d.eggSent && d.tour >= 2 && d.parcels >= 3;
    if (hidden) d.eggSent = true;
    d.goods.push({ lane: free, x: width + 26, hidden });
    d.lastFree = free;
    d.gap = speed * 0.72 + CAR_W + 30;
  }

  const at = (lane: number, reach: number) => Math.abs(lane - d.pos) < reach;
  d.goods = d.goods.filter((g) => {
    if (!(g.x < VAN.x + VAN.w && g.x + 24 > VAN.x && at(g.lane, 0.55))) return true;
    if (g.hidden) d.found = true; else d.parcels++;
    return false;
  });
  if (d.safe === 0 && d.cars.some((c) => c.x + 5 < VAN.x + VAN.w && c.x + CAR_W - 5 > VAN.x && at(c.lane, 0.5))) {
    d.lives--; d.safe = 1.6;
    if (d.lives === 0) { d.state = 'over'; return; }
  }
  if (d.parcels >= tourGoal(d.tour)) d.state = d.tour === TOURS - 1 ? 'won' : 'cleared';
}
