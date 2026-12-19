import { useEffect, useRef, type ReactNode } from 'react';
import { STAGE_H } from '../../lib/arcade';
import { Stage } from '.';

export const FONT = '"Inter Tight Variable", "Inter Tight", sans-serif';
const STEP = 1 / 120;

/** A game screen that is always 300 units high. Its width in units follows the available space. */
export function ArcadeStage({ running, tick, draw, label, onPress, onRelease, children }: {
  running: boolean; tick: (dt: number, width: number) => void; draw: (ctx: CanvasRenderingContext2D, width: number) => void;
  label: string; onPress: (yShare: number, xShare: number) => void; onRelease?: () => void; children?: ReactNode;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const fn = useRef({ tick, draw });
  fn.current = { tick, draw };

  useEffect(() => {
    const el = canvas.current!, ctx = el.getContext('2d')!;
    let width = 600;
    const paint = () => {
      const scale = el.height / STAGE_H;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, width, STAGE_H);
      fn.current.draw(ctx, width);
    };
    const fit = () => {
      const box = el.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      if (!box.height) return;
      el.width = Math.round(box.width * dpr); el.height = Math.round(box.height * dpr);
      width = (box.width / box.height) * STAGE_H;
      paint();
    };
    const watch = new ResizeObserver(fit);
    watch.observe(el); fit();
    document.fonts?.ready.then(paint);
    let frame = 0, last = 0, rest = 0;
    const loop = (now: number) => {
      rest = Math.min(0.1, rest + (last ? (now - last) / 1000 : 0)); last = now;
      for (; rest >= STEP; rest -= STEP) fn.current.tick(STEP, width);
      paint();
      frame = requestAnimationFrame(loop);
    };
    if (running) frame = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(frame); watch.disconnect(); };
  }, [running]);

  return (
    <Stage>
      <div className="mk-arcade">
        <canvas
          ref={canvas} role="img" aria-label={label}
          onPointerDown={(e) => { const b = e.currentTarget.getBoundingClientRect(); onPress((e.clientY - b.top) / b.height, (e.clientX - b.left) / b.width); }}
          onPointerUp={onRelease} onPointerCancel={onRelease} onPointerLeave={onRelease}
        />
        {children}
      </div>
    </Stage>
  );
}

/** Pauses when the tab is hidden and passes key presses on, except while a button or field is in use. */
export function useGameKeys(onKey: (key: string, down: boolean) => boolean, onHide: () => void) {
  const fn = useRef({ onKey, onHide });
  fn.current = { onKey, onHide };
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
      const target = e.target as Element;
      if ((e.key === ' ' || e.key === 'Enter') && target.closest?.('a, button, input, summary')) return;
      if (e.repeat && e.type === 'keydown') { if (e.key === ' ' || e.key.startsWith('Arrow')) e.preventDefault(); return; }
      if (fn.current.onKey(e.key.length === 1 ? e.key.toLowerCase() : e.key, e.type === 'keydown')) e.preventDefault();
    };
    const hide = () => { if (document.hidden) fn.current.onHide(); };
    window.addEventListener('keydown', key); window.addEventListener('keyup', key);
    document.addEventListener('visibilitychange', hide);
    return () => { window.removeEventListener('keydown', key); window.removeEventListener('keyup', key); document.removeEventListener('visibilitychange', hide); };
  }, []);
}

export function Overlay({ title, children }: { title: string; children: ReactNode }) {
  return <div className="mk-over"><strong>{title}</strong>{children}</div>;
}
