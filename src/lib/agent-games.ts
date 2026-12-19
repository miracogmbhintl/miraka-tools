/**
 * The games for AI agents, played in turns. They use the same rules as the games on the website.
 * There is no storage: every answer contains the state as a short text, and the agent sends it back with its next move.
 */
import { CAR_W, DAYS, jump, LANES, newDrive, newRun, OBSTACLES, releaseJump, RUNNER, runSpeed, stepDrive, stepRun, tourGoal, TOURS, VAN, type Drive, type ObstacleKind, type Run } from './arcade';
import { COLS, LEVELS, moveTo, newCatch, newHouse, stepCatch, toggle, weekGoal, WEEKS, type Catch } from './holiday';
import { bestMove, newSnake, SIZE, snakeReducer, winningLine, type Board, type Dir, type Snake } from './games';

export const AGENT_GAMES = ['tic_tac_toe', 'snake', 'ampersand_run', 'city_courier', 'gift_catch', 'midnight_windows'] as const;
export type AgentGame = (typeof AGENT_GAMES)[number];
/** An error the agent can fix itself. */
export class MoveError extends Error {}

const W = 800, DT = 1 / 120;
const bad = (): never => { throw new MoveError('This state does not belong to the game. Send the latest state back unchanged, or leave it out to start a new game.'); };
const num = (s: string, min: number, max: number) => { const n = Number(s); return s !== '' && Number.isFinite(n) && n >= min && n <= max ? n : bad(); };
const list = (s: string) => (s ? s.split('_').slice(0, 24) : []);
const finish = (state: string, text: string) => ({ text: `${text}\n\nstate: ${state}`, over: false });
const ended = (text: string) => ({ text: `${text}\n\nThe game is over. Call again without a state to play another round.`, over: true });
type Turn = { text: string; over: boolean };

/* ---------- Tic Tac Toe: the agent is X and starts ---------- */
function ticTacToe(state: string, move: string, level: string): Turn {
  let hard = level !== 'easy', board: Board = Array(9).fill(null);
  if (state) {
    const m = /^T([eh])\.([XO-]{9})$/.exec(state) ?? bad();
    hard = m[1] === 'h'; board = [...m[2]].map((c) => (c === '-' ? null : (c as 'X' | 'O')));
    if (board.filter((c) => c === 'X').length !== board.filter((c) => c === 'O').length || winningLine(board)) bad();
  }
  const draw = (b: Board) => [0, 3, 6].map((r) => [0, 1, 2].map((c) => b[r + c] ?? r + c + 1).join(' | ')).join('\n');
  const pack = (b: Board) => `T${hard ? 'h' : 'e'}.${b.map((c) => c ?? '-').join('')}`;
  if (!move) return finish(pack(board), `You are X. Choose a free field from 1 to 9.\n\n${draw(board)}`);
  const i = Number(move) - 1;
  if (!/^[1-9]$/.test(move) || board[i]) throw new MoveError(`"${move}" is not a free field. Choose one of: ${board.flatMap((c, n) => (c ? [] : [n + 1])).join(', ')}.`);
  board = board.with(i, 'X');
  if (winningLine(board)) return ended(`${draw(board)}\n\nYou win!`);
  if (board.every(Boolean)) return ended(`${draw(board)}\n\nA draw.${hard ? ' Nobody gets more than that against this opponent.' : ''}`);
  const free = board.flatMap((c, n) => (c ? [] : [n]));
  const reply = !hard && Math.random() < 0.6 ? free[Math.floor(Math.random() * free.length)] : bestMove(board, 'O');
  board = board.with(reply, 'O');
  if (winningLine(board)) return ended(`${draw(board)}\n\nO played ${reply + 1} and wins.`);
  return finish(pack(board), `O played ${reply + 1}. Your turn.\n\n${draw(board)}`);
}

/* ---------- Snake: a string of steps such as RRUUL ---------- */
const LETTER: Record<string, Dir> = { U: 'up', D: 'down', L: 'left', R: 'right' };
const BACK: Record<string, number> = { U: SIZE, D: -SIZE, L: 1, R: -1 };
function snake(state: string, move: string): Turn {
  let s: Snake = newSnake('running');
  if (state) {
    const m = /^S(\d{1,4})\.(\d{1,3})\.(\d{1,3})\.([UDLR]{2,195})$/.exec(state) ?? bad();
    const cells = SIZE * SIZE - 1, body = [num(m[3], 0, cells)];
    for (const d of m[4]) {
      const at = body.at(-1)!, next = at + BACK[d];
      if (next < 0 || next > cells || (Math.abs(BACK[d]) === 1 && Math.floor(next / SIZE) !== Math.floor(at / SIZE)) || body.includes(next)) bad();
      body.push(next);
    }
    s = { body, food: num(m[2], 0, cells), dir: LETTER[m[4][0]], queue: [], state: 'running', score: Number(m[1]) };
    if (body.includes(s.food)) bad();
  }
  const steps = move.toUpperCase().replace(/[\s,]/g, '');
  if (!/^[UDLR]{0,60}$/.test(steps)) throw new MoveError('Send up to 60 steps as letters: U, D, L, R. Example: RRRUU.');
  const before = s.score;
  for (const c of steps) {
    s = snakeReducer(snakeReducer(s, { type: 'turn', dir: LETTER[c] }), { type: 'tick' });
    if (s.state !== 'running') break;
  }
  const spot = (i: number) => `column ${(i % SIZE) + 1}, row ${Math.floor(i / SIZE) + 1}`;
  const board = Array.from({ length: SIZE }, (_, r) => Array.from({ length: SIZE }, (_, c) => { const i = r * SIZE + c; return i === s.body[0] ? 'H' : s.body.includes(i) ? 'o' : i === s.food ? '*' : '.'; }).join('')).join('\n');
  if (s.state === 'won') return ended(`You filled the whole board. Score ${s.score}.`);
  if (s.state === 'over') return ended(`${board}\n\nThe snake hit a wall or itself. Final score ${s.score}.`);
  const letters = s.body.slice(1).map((c, i) => { const diff = c - s.body[i]; return Object.keys(BACK).find((k) => BACK[k] === diff); }).join('');
  return finish(`S${s.score}.${s.food}.${s.body[0]}.${letters}`, `Score ${s.score}${s.score > before ? ` (+${s.score - before})` : ''}. Head H at ${spot(s.body[0])}, moving ${s.dir}. Food * at ${spot(s.food)}. The board has ${SIZE} columns and ${SIZE} rows.\n\n${board}\n\nSend your next steps, for example RRRUU.`);
}

/* ---------- Ampersand Run: choose when to jump over the next obstacle ---------- */
const KINDS = Object.keys(OBSTACLES) as ObstacleKind[];
const front = RUNNER.x + RUNNER.w;
function run(state: string, move: string): Turn {
  // The hidden envelope only exists in the browser game, where a person can open it.
  const r: Run = { ...newRun('running'), found: true };
  if (state) {
    const m = /^R([\d.]{1,12})!(-?[\d.]{1,9})!((?:[012]:-?[\d.]{1,7}_?){0,6})$/.exec(state) ?? bad();
    r.dist = num(m[1], 0, 1e6); r.gap = num(m[2], -50, 3000);
    r.score = Math.floor(r.dist / 10); r.day = Math.min(4, Math.floor(r.score / 400));
    r.obstacles = list(m[3].replace(/_$/, '')).map((o) => { const [k, x] = o.split(':'); return { kind: KINDS[Number(k)], x: num(x, -60, 900) }; });
  }
  const next = () => r.obstacles.find((o) => o.x + OBSTACLES[o.kind].w > RUNNER.x);
  const m = /^\s*(\d{1,3}(?:\.\d+)?)\s*(short|long)?(?:\s*x\s*([1-9]))?\s*$/i.exec(move);
  if (move && !m) throw new MoveError('Send the distance at which to jump and the kind of jump, for example "60 long". Add x3 to use the same jump for the next three obstacles.');
  let cleared = 0;
  for (let n = m ? Number(m[3] ?? 1) : 0; n > 0 && r.state === 'running'; n--) {
    while (!next()) stepRun(r, DT, W);
    const target = next()!, at = Number(m![1]), long = m![2]?.toLowerCase() !== 'short';
    let jumped = false;
    while (r.state === 'running' && (target.x + OBSTACLES[target.kind].w > RUNNER.x || r.y > 0 || r.vy > 0)) {
      if (!jumped && target.x - front <= at) { jumped = true; jump(r); if (!long) releaseJump(r); }
      stepRun(r, DT, W);
    }
    if (r.state === 'running') cleared++;
  }
  if (r.state === 'over') return ended(`${cleared ? `Cleared ${cleared}, then crashed` : 'Crashed'} into an obstacle on ${DAYS[r.day]}. Final score ${r.score}.${r.day === 4 ? ' You made it to Friday!' : ''}`);
  while (!next()) stepRun(r, DT, W);
  const o = next()!, size = OBSTACLES[o.kind], speed = Math.round(runSpeed(r.day, W));
  const pack = `R${r.dist.toFixed(1)}!${r.gap.toFixed(1)}!${r.obstacles.map((x) => `${KINDS.indexOf(x.kind)}:${x.x.toFixed(1)}`).join('_')}`;
  const names = { stack: 'a stack of paper', cup: 'a coffee cup', binders: 'a row of binders' };
  return finish(pack, `${cleared ? `Cleared ${cleared}. ` : ''}${DAYS[r.day]}, score ${r.score}. Each day takes 400 points and gets faster.\nNext: ${names[o.kind]}, ${size.w} wide and ${size.h} high, ${Math.round(o.x - front)} units ahead. You run ${speed} units per second and are ${RUNNER.w} wide.\nA long jump lasts 0.67 seconds and covers ${Math.round(speed * 0.67)} units. A short jump lasts 0.45 seconds and covers ${Math.round(speed * 0.45)} units, highest in the middle at ${108} (long) or ${49} (short).\n\nSend the distance to the obstacle at which to jump, for example "60 long".`);
}

/* ---------- City Courier: choose the lane for the next rows of traffic ---------- */
function courier(state: string, move: string, tour: number): Turn {
  let d: Drive = { ...newDrive(Math.max(0, Math.min(TOURS - 1, tour - 1)), 'running'), found: true };
  if (state) {
    const m = /^C([0-4])\.([0-3])\.([1-3])\.(\d{1,2})\.([0-3])!(-?[\d.]{1,9})!((?:[0-3]:-?[\d.]{1,7}:[012]_?){0,16})!((?:[0-3]:-?[\d.]{1,7}_?){0,8})$/.exec(state) ?? bad();
    d = { ...d, tour: Number(m[1]), lane: Number(m[2]), pos: Number(m[2]), lives: Number(m[3]), parcels: num(m[4], 0, tourGoal(Number(m[1])) - 1), lastFree: Number(m[5]), gap: num(m[6], -50, 3000) };
    d.cars = list(m[7].replace(/_$/, '')).map((c) => { const [l, x, tone] = c.split(':'); return { lane: Number(l), x: num(x, -90, 900), tone: Number(tone) }; });
    d.goods = list(m[8].replace(/_$/, '')).map((c) => { const [l, x] = c.split(':'); return { lane: Number(l), x: num(x, -90, 900), hidden: false }; });
  }
  /** Cars and parcels that appeared together form one row. */
  const rows = () => {
    const all = [...d.cars.map((c) => ({ lane: c.lane, x: c.x, end: c.x + CAR_W, car: true })), ...d.goods.map((g) => ({ lane: g.lane, x: g.x, end: g.x + 24, car: false }))].filter((o) => o.end > VAN.x).sort((a, b) => a.x - b.x);
    const out: (typeof all)[] = [];
    for (const o of all) { const last = out.at(-1); if (last && o.x - last[0].x < 90) last.push(o); else out.push([o]); }
    return out;
  };
  const ahead = () => { for (let i = 0; d.state === 'running' && rows().length < 2 && i < 2000; i++) stepDrive(d, DT, W); };
  const lanes = move.split(/[\s,]+/).filter(Boolean);
  if (lanes.length > 3 || lanes.some((l) => !/^[1-4]$/.test(l))) throw new MoveError('Send one to three lanes from 1 (top) to 4 (bottom), one for each coming row. Example: 2, 3.');
  const before = { lives: d.lives, parcels: d.parcels };
  ahead();
  for (const l of lanes) {
    d.lane = Number(l) - 1;
    const row = rows()[0], until = d.dist + Math.max(...row.map((o) => o.end)) - VAN.x + 1;
    while (d.state === 'running' && d.dist < until) stepDrive(d, DT, W);
    d.safe = 0;
    ahead();
  }
  const news = [d.parcels > before.parcels && `Collected ${d.parcels - before.parcels}.`, d.lives < before.lives && `Crashed ${before.lives - d.lives} time(s).`].filter(Boolean).join(' ');
  if (d.state === 'won') return ended('All five tours delivered. The city thanks you!');
  if (d.state === 'over') return ended(`The van needs a garage. ${d.parcels} of ${tourGoal(d.tour)} parcels on tour ${d.tour + 1}.`);
  if (d.state === 'cleared') { const n = d.tour + 1; d = { ...newDrive(n, 'running'), found: true }; ahead(); return show(d, rows(), `Tour ${n} delivered! Tour ${n + 1} starts and is faster.`); }
  return show(d, rows(), news);
}
function show(d: Drive, rows: { lane: number; x: number; car: boolean }[][], news: string): Turn {
  const pack = `C${d.tour}.${d.lane}.${d.lives}.${d.parcels}.${d.lastFree}!${d.gap.toFixed(1)}!${d.cars.map((c) => `${c.lane}:${c.x.toFixed(1)}:${c.tone}`).join('_')}!${d.goods.map((g) => `${g.lane}:${g.x.toFixed(1)}`).join('_')}`;
  const road = Array.from({ length: LANES }, (_, l) => `lane ${l + 1}  ${d.lane === l ? 'VAN' : '   '}  ${rows.map((r) => { const o = r.filter((x) => x.lane === l); return o.some((x) => x.car) ? 'car   ' : o.length ? 'PARCEL' : '-     '; }).join('  ')}`).join('\n');
  return finish(pack, `${news ? `${news} ` : ''}Tour ${d.tour + 1} of ${TOURS}: ${d.parcels} of ${tourGoal(d.tour)} parcels, ${d.lives} lives. The coming rows from left to right:\n\n${road}\n\nSend the lane for each coming row, for example "2, 3".`);
}

/* ---------- Gift Catch: choose the column for the next parcels ---------- */
function gifts(state: string, move: string): Turn {
  let g: Catch = { ...newCatch(0, 'running'), found: true };
  if (state) {
    const m = /^G([0-3])\.([0-6])\.([1-3])\.(\d{1,2})\.(\d{1,5})\.([0-6])!(-?[\d.]{1,8})!((?:[0-6]:-?[\d.]{1,6}:[gi]_?){0,24})$/.exec(state) ?? bad();
    g = { ...g, week: Number(m[1]), col: Number(m[2]), pos: Number(m[2]), lives: Number(m[3]), gifts: num(m[4], 0, weekGoal(Number(m[1])) - 1), score: Number(m[5]), last: Number(m[6]), gap: num(m[7], -20, 100) };
    g.items = list(m[8].replace(/_$/, '')).map((x) => { const [c, y, k] = x.split(':'); return { col: Number(c), y: num(y, -40, 320), kind: k === 'g' ? 'gift' as const : 'ice' as const }; });
  }
  /** Items that started together form one row. Rows that have passed the sledge are left out. */
  const rows = () => {
    const out: Catch['items'][] = [];
    for (const i of g.items.filter((x) => x.y < 264).sort((a, b) => b.y - a.y)) { const l = out.at(-1); if (l && l[0].y - i.y < 30) l.push(i); else out.push([i]); }
    return out;
  };
  const ahead = () => { for (let i = 0; g.state === 'running' && (rows().length < 2 || rows()[0][0].y < 60) && i < 3000; i++) stepCatch(g, DT); };
  const cols = move.split(/[\s,]+/).filter(Boolean);
  if (cols.length > 2 || cols.some((c) => !/^[1-7]$/.test(c))) throw new MoveError('Send one or two columns from 1 (left) to 7 (right), one for each coming row. Example: 3, 5.');
  const before = { lives: g.lives, gifts: g.gifts };
  ahead();
  for (const c of cols) {
    if (g.state !== 'running') break;
    moveTo(g, Number(c) - 1);
    const row = rows()[0], end = 265 - Math.min(...row.map((i) => i.y));
    for (let fallen = 0, speed = 92 + g.week * 26; g.state === 'running' && fallen < end; fallen += speed * DT) stepCatch(g, DT);
    g.safe = 0; ahead();
  }
  let news = [g.gifts > before.gifts && `Caught ${g.gifts - before.gifts}.`, g.lives < before.lives && `Hit by an icicle ${before.lives - g.lives} time(s).`].filter(Boolean).join(' ');
  if (g.state === 'won') return ended(`All four weeks of Advent done, score ${g.score}. Merry Christmas to you and your human!`);
  if (g.state === 'over') return ended(`The sledge needs a break. Final score ${g.score}, week ${g.week + 1} of ${WEEKS}.`);
  if (g.state === 'cleared') { news = `Week ${g.week + 1} done! The next one is faster.`; g = { ...newCatch(g.week + 1, 'running', g.score), found: true }; ahead(); }
  const draw = rows().slice(0, 3).map((r, n) => `${n === 0 ? 'next  ' : 'then  '}${Array.from({ length: COLS }, (_, c) => { const i = r.find((x) => x.col === c); return i ? (i.kind === 'ice' ? '!' : 'P') : '.'; }).join(' ')}`).join('\n');
  return finish(`G${g.week}.${g.col}.${g.lives}.${g.gifts}.${g.score}.${g.last}!${g.gap.toFixed(1)}!${g.items.map((i) => `${i.col}:${i.y.toFixed(1)}:${i.kind === 'ice' ? 'i' : 'g'}`).join('_')}`,
    `${news ? `${news} ` : ''}Advent week ${g.week + 1} of ${WEEKS}: ${g.gifts} of ${weekGoal(g.week)} parcels, ${g.lives} lives, score ${g.score}. Your sledge is in column ${g.col + 1}. P is a parcel, ! an icicle.\n\n      1 2 3 4 5 6 7\n${draw}\n\nSend the column for the next rows, for example "3, 5".`);
}

/* ---------- Midnight on the Rhine: light all windows ---------- */
function windows(state: string, move: string, level: number): Turn {
  let { level: n, moves, lit, par } = newHouse(Math.max(0, Math.min(LEVELS.length - 1, level - 1)));
  if (state) {
    const m = /^M([0-7])\.(\d{1,3})\.([01]{9,25})$/.exec(state) ?? bad();
    n = Number(m[1]); moves = Number(m[2]); par = n + 2; lit = [...m[3]].map((c) => c === '1');
    if (lit.length !== LEVELS[n] ** 2) bad();
  }
  const size = LEVELS[n], names = move.toUpperCase().split(/[\s,]+/).filter(Boolean);
  if (names.length > 30) throw new MoveError('Send at most 30 windows at once.');
  for (const w of names) {
    const c = w.charCodeAt(0) - 65, r = Number(w.slice(1)) - 1;
    if (!/^[A-E][1-5]$/.test(w) || c >= size || r >= size) throw new MoveError(`"${w}" is not a window. Use a column letter A to ${String.fromCharCode(64 + size)} and a row 1 to ${size}, for example B2.`);
    lit = toggle(lit, size, r * size + c); moves++;
    if (lit.every(Boolean)) break;
  }
  const draw = () => `   ${Array.from({ length: LEVELS[n] }, (_, c) => String.fromCharCode(65 + c)).join(' ')}\n${Array.from({ length: LEVELS[n] }, (_, r) => `${r + 1}  ${lit.slice(r * LEVELS[n], (r + 1) * LEVELS[n]).map((x) => (x ? '*' : '.')).join(' ')}`).join('\n')}`;
  let news = '';
  if (lit.every(Boolean)) {
    if (n === LEVELS.length - 1) return ended(`House ${n + 1} is lit after ${moves} moves (possible in ${par}). All eight houses shine. Happy new year to you and your human!`);
    news = `House ${n + 1} is lit after ${moves} moves (possible in ${par}). `;
    ({ level: n, moves, lit, par } = newHouse(n + 1));
  }
  return finish(`M${n}.${moves}.${lit.map(Number).join('')}`, `${news}House ${n + 1} of ${LEVELS.length}, ${moves} moves so far, possible in ${par}. * is lit, . is dark. Choosing a window switches it and the windows directly above, below, left and right of it.\n\n${draw()}\n\nSend one or more windows, for example "B2 C3".`);
}

export function playGame(game: AgentGame, { state = '', move = '', level = '', tour = 1 }: { state?: string; move?: string; level?: string; tour?: number } = {}): Turn {
  const s = state.trim(), m = move.trim();
  if (game === 'tic_tac_toe') return ticTacToe(s, m, level);
  if (game === 'snake') return snake(s, m);
  if (game === 'ampersand_run') return run(s, m);
  if (game === 'gift_catch') return gifts(s, m);
  if (game === 'midnight_windows') return windows(s, m, tour);
  return courier(s, m, tour);
}
