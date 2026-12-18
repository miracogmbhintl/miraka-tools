export type Mark = 'X' | 'O';
export type Board = (Mark | null)[];
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
export const winningLine = (b: Board) => LINES.find(([x, y, z]) => b[x] && b[x] === b[y] && b[x] === b[z]) ?? null;

/** Best move for `me` (full search, so it never loses). */
export function bestMove(board: Board, me: Mark): number {
  const other: Mark = me === 'X' ? 'O' : 'X';
  const score = (b: Board, turn: Mark, depth: number): number => {
    const line = winningLine(b);
    if (line) return b[line[0]] === me ? 10 - depth : depth - 10;
    const free = b.flatMap((v, i) => (v ? [] : [i]));
    if (!free.length) return 0;
    const all = free.map((i) => score(b.with(i, turn), turn === 'X' ? 'O' : 'X', depth + 1));
    return turn === me ? Math.max(...all) : Math.min(...all);
  };
  return board.flatMap((v, i) => (v ? [] : [{ i, s: score(board.with(i, me), other, 1) }])).sort((a, b) => b.s - a.s)[0].i;
}

export const SIZE = 14;
export type Dir = 'up' | 'down' | 'left' | 'right';
export interface Snake { body: number[]; food: number; dir: Dir; queue: Dir[]; state: 'ready' | 'running' | 'paused' | 'over' | 'won'; score: number }
const OPPOSITE: Record<Dir, Dir> = { up: 'down', down: 'up', left: 'right', right: 'left' };

const placeFood = (body: number[]) => {
  const free = Array.from({ length: SIZE * SIZE }, (_, i) => i).filter((i) => !body.includes(i));
  return free.length ? free[Math.floor(Math.random() * free.length)] : -1;
};
export const newSnake = (state: Snake['state'] = 'ready'): Snake => {
  const body = [3, 2, 1].map((x) => 7 * SIZE + x);
  return { body, food: 7 * SIZE + 9, dir: 'right', queue: [], state, score: 0 };
};

export type SnakeAction = { type: 'tick' } | { type: 'turn'; dir: Dir } | { type: 'start' } | { type: 'pause' };
export function snakeReducer(s: Snake, a: SnakeAction): Snake {
  if (a.type === 'start') return s.state === 'paused' ? { ...s, state: 'running' } : newSnake('running');
  if (a.type === 'pause') return s.state === 'running' ? { ...s, state: 'paused' } : s.state === 'paused' ? { ...s, state: 'running' } : s;
  if (a.type === 'turn') {
    const last = s.queue.at(-1) ?? s.dir;
    return s.state !== 'running' || a.dir === last || a.dir === OPPOSITE[last] || s.queue.length > 1 ? s : { ...s, queue: [...s.queue, a.dir] };
  }
  if (s.state !== 'running') return s;
  const [dir = s.dir, ...queue] = s.queue;
  const x = (s.body[0] % SIZE) + (dir === 'right' ? 1 : dir === 'left' ? -1 : 0);
  const y = Math.floor(s.body[0] / SIZE) + (dir === 'down' ? 1 : dir === 'up' ? -1 : 0);
  const head = y * SIZE + x, eats = head === s.food;
  const rest = eats ? s.body : s.body.slice(0, -1);
  if (x < 0 || y < 0 || x >= SIZE || y >= SIZE || rest.includes(head)) return { ...s, state: 'over' };
  const body = [head, ...rest];
  if (!eats) return { ...s, body, dir, queue };
  const food = placeFood(body);
  return { ...s, body, dir, queue, food, score: s.score + 10, state: food < 0 ? 'won' : 'running' };
}
