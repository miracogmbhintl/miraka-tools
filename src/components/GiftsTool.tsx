import { useReducer, useRef, useState } from 'react';
import { store } from '../lib/browser';
import { celebrate } from '../lib/celebrate';
import { CATCH_END, COLS, moveTo, newCatch, stepCatch, weekGoal, WEEKS, type Catch } from '../lib/holiday';
import { t } from '../lib/i18n';
import { Bonus, useBonus } from './Bonus';
import { Panel, Workbench } from './kit';
import { ArcadeStage, FONT, Overlay, useGameKeys } from './kit/arcade';

const INK = '#1A1A1A', ORANGE = '#F37021', MINT = '#81D8D0';

function paint(c: CanvasRenderingContext2D, width: number, g: Catch) {
  const cell = width / COLS, mid = (col: number) => (col + 0.5) * cell;
  c.fillStyle = '#EEF1F4'; c.fillRect(0, 0, width, 300);
  // Hills, fir trees and slow snow
  c.fillStyle = '#E1E6EB';
  for (let x = -40; x < width + 80; x += 92) { const h = 70 + ((x * 7) % 45); c.beginPath(); c.moveTo(x, 272); c.lineTo(x + 34, 272 - h); c.lineTo(x + 68, 272); c.fill(); c.beginPath(); c.moveTo(x + 8, 246); c.lineTo(x + 34, 250 - h - 20); c.lineTo(x + 60, 246); c.fill(); }
  c.fillStyle = '#fff'; c.fillRect(0, 268, width, 32);
  for (let i = 0; i < 46; i++) { c.beginPath(); c.arc((i * 97.3 + Math.sin(g.time + i) * 12 + width) % width, (i * 53.7 + g.time * (14 + (i % 5) * 5)) % 270, 1.4 + (i % 3) * 0.7, 0, 7); c.fill(); }
  for (const i of g.items) {
    const x = mid(i.col), y = i.y;
    if (i.kind === 'ice') { c.fillStyle = '#7B8794'; c.beginPath(); c.moveTo(x - 9, y - 6); c.lineTo(x + 9, y - 6); c.lineTo(x, y + 26); c.fill(); c.fillStyle = '#C7D0D9'; c.beginPath(); c.moveTo(x - 4, y - 6); c.lineTo(x + 1, y - 6); c.lineTo(x - 1, y + 14); c.fill(); continue; }
    c.fillStyle = i.kind === 'bonus' ? MINT : i.col % 2 ? ORANGE : INK; c.fillRect(x - 13, y, 26, 24);
    c.fillStyle = i.kind === 'bonus' ? INK : '#fff'; c.fillRect(x - 2.5, y, 5, 24); c.fillRect(x - 13, y + 9, 26, 4);
    c.strokeStyle = c.fillStyle === '#ffffff' ? INK : INK; c.lineWidth = 2.5; c.beginPath(); c.ellipse(x - 6, y - 4, 6, 3.5, 0.5, 0, 7); c.ellipse(x + 6, y - 4, 6, 3.5, -0.5, 0, 7); c.stroke();
  }
  if (g.safe === 0 || Math.floor(g.safe * 8) % 2) {
    const x = mid(g.pos), y = CATCH_END + 2;
    c.strokeStyle = INK; c.lineWidth = 3.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - 32, y + 8); c.lineTo(x + 28, y + 8); c.quadraticCurveTo(x + 39, y + 7, x + 36, y - 5); c.moveTo(x - 18, y - 4); c.lineTo(x - 18, y + 8); c.moveTo(x + 16, y - 4); c.lineTo(x + 16, y + 8); c.stroke(); c.lineCap = 'butt';
    c.fillStyle = ORANGE; c.beginPath(); c.roundRect(x - 28, y - 24, 56, 21, 7); c.fill();
    c.fillStyle = INK; c.font = `900 22px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('&', x, y - 12);
  }
}

export default function GiftsTool() {
  const game = useRef(newCatch());
  const [, redraw] = useReducer((n: number) => n + 1, 0);
  const [best, setBest] = useState(() => store.get('gifts-best', 0));
  const bonus = useBonus();
  const width = useRef(600);
  const g = game.current, running = g.state === 'running';

  const start = () => {
    if (g.state === 'paused') g.state = 'running';
    else game.current = { ...newCatch(g.state === 'cleared' ? g.week + 1 : 0, 'running', g.state === 'cleared' ? g.score : 0), found: bonus.found };
    redraw();
  };
  const pause = () => { if (game.current.state === 'running') { game.current.state = 'paused'; redraw(); } };
  const tick = (dt: number, w: number) => {
    width.current = w;
    const x = game.current, before = `${x.gifts}/${x.lives}/${x.state}`, had = x.found;
    stepCatch(x, dt);
    if (x.found && !had) { if (x.state === 'running') x.state = 'paused'; bonus.reveal(); }
    if (x.state === 'cleared' || x.state === 'won') celebrate();
    if (x.state !== 'running' && x.score > store.get('gifts-best', 0)) { setBest(x.score); store.set('gifts-best', x.score); }
    if (`${x.gifts}/${x.lives}/${x.state}` !== before) redraw();
  };
  useGameKeys((key, down) => {
    const left = key === 'ArrowLeft' || key === 'a', right = key === 'ArrowRight' || key === 'd';
    if (left || right) { if (down) moveTo(game.current, game.current.col + (left ? -1 : 1)); return running; }
    if ((key === ' ' || key === 'p') && down) { if (running) pause(); else start(); return true; }
    return false;
  }, pause);

  const title = { ready: t('Parcels are falling from the sky'), running: '', paused: t('Paused'), over: t('The sledge needs a break'), cleared: t('Advent week {n} done', { n: g.week + 1 }), won: t('Merry Christmas!') }[g.state];
  const action = { ready: t('Start game'), running: '', paused: t('Continue'), over: t('Play again'), cleared: t('Start week {n}', { n: g.week + 2 }), won: t('Play again') }[g.state];
  return (
    <Workbench controls={<>
      <Panel><div className="mk-score"><div><b>{g.gifts}/{weekGoal(g.week)}</b>{t('Parcels')}</div><div><b>{g.lives}</b>{t('Lives')}</div><div><b>{best}</b>{t('Best')}</div></div></Panel>
      <Panel title={t('Advent')}><ol className="mk-steps">{Array.from({ length: WEEKS }, (_, i) => <li key={i} aria-current={i === g.week && g.state !== 'ready' ? 'step' : undefined} className={i < g.week ? 'is-done' : ''}>{t('Week {n}', { n: i + 1 })}</li>)}</ol></Panel>
      <Panel title={t('How to play')}><p>{t('Move the sledge with the left and right arrow keys. On a phone, tap where it should go. Catch the parcels and avoid the icicles.')}</p></Panel>
      <Bonus {...bonus} game="Gift Catch" />
    </>}>
      <ArcadeStage running={running} tick={tick} draw={(c, w) => { width.current = w; paint(c, w, game.current); }} label={t('{name}, parcels {n} of {m}', { name: t('Gift Catch'), n: g.gifts, m: weekGoal(g.week) })} onPress={(_, x) => moveTo(game.current, Math.floor(x * COLS))}>
        {!running && <Overlay title={title}>{g.state === 'won' && <p>{t('Score')}: {g.score}</p>}<button type="button" className="mk-btn mk-btn-go" onClick={start}>{action}</button></Overlay>}
      </ArcadeStage>
    </Workbench>
  );
}
