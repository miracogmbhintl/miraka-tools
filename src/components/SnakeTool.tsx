import { useEffect, useReducer, useRef, useState } from 'react';
import { store } from '../lib/browser';
import { newSnake, SIZE, snakeReducer, type Dir } from '../lib/games';
import { Panel, Stage, Workbench } from './kit';

const KEYS: Record<string, Dir> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' };

export default function SnakeTool() {
  const [game, send] = useReducer(snakeReducer, undefined, () => newSnake());
  const [best, setBest] = useState(() => store.get('snake-best', 0));
  const touch = useRef<{ x: number; y: number } | null>(null);
  const running = game.state === 'running';
  const speed = Math.max(80, 190 - game.score * 0.9);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => send({ type: 'tick' }), speed);
    return () => clearInterval(t);
  }, [running, speed]);

  useEffect(() => { if (game.score > best) { setBest(game.score); store.set('snake-best', game.score); } }, [game.score, best]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const dir = KEYS[e.key] ?? KEYS[e.key.toLowerCase()];
      if (dir && running) { e.preventDefault(); send({ type: 'turn', dir }); }
      else if (e.key === ' ' && !(e.target as Element).closest?.('a, button, summary')) { e.preventDefault(); send({ type: running ? 'pause' : 'start' }); }
    };
    const onHide = () => { if (document.hidden && running) send({ type: 'pause' }); };
    window.addEventListener('keydown', onKey);
    document.addEventListener('visibilitychange', onHide);
    return () => { window.removeEventListener('keydown', onKey); document.removeEventListener('visibilitychange', onHide); };
  }, [running]);

  const message = { ready: 'Ready?', running: '', paused: 'Paused', over: 'Game over', won: 'You filled the board!' }[game.state];
  const cells = Array.from({ length: SIZE * SIZE }, (_, i) => (i === game.body[0] ? 'head' : game.body.includes(i) ? 'body' : i === game.food ? 'food' : ''));

  return (
    <Workbench
      controls={
        <>
          <Panel><div className="mk-score"><div><b>{game.score}</b>Score</div><div><b>{best}</b>Best</div></div></Panel>
          <Panel title="How to play"><p>Steer with the arrow keys or WASD. On a phone, swipe on the board. Space pauses the game.</p></Panel>
          {best > 0 && <button type="button" className="mk-btn mk-btn-quiet" onClick={() => { setBest(0); store.set('snake-best', 0); }} disabled={running}>Reset best score</button>}
        </>
      }
    >
      <Stage>
        <div
          className="mk-board mk-snake" role="img" aria-label={`Snake board, score ${game.score}`}
          onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
          onTouchMove={(e) => {
            if (!touch.current) return;
            const dx = e.touches[0].clientX - touch.current.x, dy = e.touches[0].clientY - touch.current.y;
            if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
            send({ type: 'turn', dir: Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up' });
            touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
          }}
        >
          {cells.map((c, i) => <i key={i} className={c} />)}
          {!running && <div className="mk-snake-over"><strong>{message}</strong><button type="button" className="mk-btn" onClick={() => send({ type: 'start' })}>{game.state === 'paused' ? 'Continue' : 'Start game'}</button></div>}
        </div>
      </Stage>
    </Workbench>
  );
}
