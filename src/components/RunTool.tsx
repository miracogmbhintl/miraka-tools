import { useReducer, useRef, useState } from 'react';
import { DAYS, GROUND, jump, newRun, OBSTACLES, releaseJump, RUNNER, stepRun, type Run } from '../lib/arcade';
import { store } from '../lib/browser';
import { celebrate } from '../lib/celebrate';
import { t } from '../lib/i18n';
import { Bonus, useBonus } from './Bonus';
import { Panel, Workbench } from './kit';
import { ArcadeStage, FONT, Overlay, useGameKeys } from './kit/arcade';

const INK = '#1A1A1A', ORANGE = '#F37021', MINT = '#81D8D0';

/** Basel in grey: the stepped Roche towers, the minster and a few roofs. Repeats every 620 units. */
function skyline(c: CanvasRenderingContext2D, x: number) {
  c.fillRect(x, GROUND - 44, 70, 44);
  for (let i = 0; i < 5; i++) c.fillRect(x + 96 + i * 5, GROUND - 30 - i * 26, 54 - i * 5, 30 + i * 26);
  c.fillRect(x + 176, GROUND - 60, 66, 60);
  c.fillRect(x + 270, GROUND - 52, 92, 52);
  for (const tx of [276, 332]) { c.fillRect(x + tx, GROUND - 86, 22, 86); c.beginPath(); c.moveTo(x + tx, GROUND - 86); c.lineTo(x + tx + 11, GROUND - 138); c.lineTo(x + tx + 22, GROUND - 86); c.fill(); }
  c.fillRect(x + 392, GROUND - 36, 88, 36);
  c.fillRect(x + 506, GROUND - 70, 40, 70);
}

function paint(c: CanvasRenderingContext2D, width: number, r: Run) {
  c.fillStyle = '#E9E9E9';
  for (let x = -((r.dist * 0.25) % 620); x < width; x += 620) skyline(c, x);
  c.fillStyle = INK;
  c.fillRect(0, GROUND, width, 4);
  c.fillStyle = '#C9C7C8';
  for (let x = -(r.dist % 90); x < width; x += 90) { c.fillRect(x, GROUND + 16, 26, 3); c.fillRect(x + 48, GROUND + 30, 14, 3); }
  for (const o of r.obstacles) {
    const { w, h } = OBSTACLES[o.kind], y = GROUND - h;
    c.fillStyle = INK;
    if (o.kind === 'stack') for (let i = 0; i < 4; i++) c.fillRect(o.x + (i % 2) * 3, y + i * 7, w - 3, 5);
    else if (o.kind === 'cup') {
      c.beginPath(); c.moveTo(o.x, y + 5); c.lineTo(o.x + w, y + 5); c.lineTo(o.x + w - 5, GROUND); c.lineTo(o.x + 5, GROUND); c.fill();
      c.fillRect(o.x - 2, y, w + 4, 5); c.fillStyle = '#fff'; c.fillRect(o.x + 3, y + 13, w - 6, 9);
    } else for (let i = 0; i < 3; i++) { c.fillStyle = INK; c.fillRect(o.x + i * 16, y, 14, h); c.fillStyle = '#fff'; c.fillRect(o.x + i * 16 + 3, y + 8, 8, 14); }
  }
  if (r.egg) {
    const y = GROUND - r.egg.y - 20 + Math.sin(r.dist / 30) * 2;
    c.fillStyle = MINT; c.fillRect(r.egg.x, y, 28, 20);
    c.strokeStyle = INK; c.lineWidth = 2.5; c.strokeRect(r.egg.x, y, 28, 20);
    c.beginPath(); c.moveTo(r.egg.x, y); c.lineTo(r.egg.x + 14, y + 11); c.lineTo(r.egg.x + 28, y); c.stroke();
  }
  const feet = GROUND - r.y, stride = r.y > 0 ? 5 : Math.sin(r.dist / 13) * 8;
  c.strokeStyle = INK; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(RUNNER.x + 12, feet - 10); c.lineTo(RUNNER.x + 12 + stride, feet - 2); c.moveTo(RUNNER.x + 20, feet - 10); c.lineTo(RUNNER.x + 20 - stride, feet - 2); c.stroke();
  c.lineCap = 'butt';
  c.fillStyle = ORANGE; c.font = `900 42px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  c.fillText('&', RUNNER.x + RUNNER.w / 2, feet - 8);
}

export default function RunTool() {
  const game = useRef(newRun());
  const [, redraw] = useReducer((n: number) => n + 1, 0);
  const [best, setBest] = useState(() => store.get('run-best', 0));
  const bonus = useBonus();
  const r = game.current, running = r.state === 'running';

  const start = () => { if (r.state === 'paused') r.state = 'running'; else game.current = { ...newRun('running'), found: bonus.found }; redraw(); };
  const pause = () => { if (game.current.state === 'running') { game.current.state = 'paused'; redraw(); } };
  const tick = (dt: number, width: number) => {
    const g = game.current, before = g.score, had = g.found, was = g.state;
    stepRun(g, dt, width);
    if (g.found && !had) { g.state = 'paused'; bonus.reveal(); }
    if (g.state === 'over' && was !== 'over' && g.score > best) { if (best) celebrate(); setBest(g.score); store.set('run-best', g.score); }
    if (g.score !== before || g.state !== was) redraw();
  };
  useGameKeys((key, down) => {
    if (key === ' ' || key === 'ArrowUp' || key === 'w') { if (!down) releaseJump(game.current); else if (running) jump(game.current); else start(); return true; }
    if (key === 'p' && down) { if (running) pause(); else if (r.state === 'paused') start(); return true; }
    return false;
  }, pause);

  return (
    <Workbench
      controls={
        <>
          <Panel><div className="mk-score"><div><b>{r.score}</b>{t('Score')}</div><div><b>{best}</b>{t('Best')}</div></div></Panel>
          <Panel title={t('The work week')}><ol className="mk-steps">{DAYS.map((d, i) => <li key={d} aria-current={i === r.day && r.state !== 'ready' ? 'step' : undefined} className={i < r.day ? 'is-done' : ''}>{t(d)}</li>)}</ol></Panel>
          <Panel title={t('How to play')}><p>{t('Jump with the space bar or a tap. Hold for a higher jump. P pauses the game.')}</p></Panel>
          <Bonus {...bonus} game="Ampersand Run" />
        </>
      }
    >
      <ArcadeStage running={running} tick={tick} draw={(c, w) => paint(c, w, game.current)} label={t('{name}, score {n}', { name: 'Ampersand Run', n: r.score })} onPress={() => jump(game.current)} onRelease={() => releaseJump(game.current)}>
        {!running && (
          <Overlay title={r.state === 'ready' ? t('Ready for Monday?') : r.state === 'paused' ? t('Paused') : r.day === 4 ? t('You made it to Friday!') : t('The week ended on {day}', { day: t(DAYS[r.day]) })}>
            <button type="button" className="mk-btn mk-btn-go" onClick={start}>{r.state === 'paused' ? t('Continue') : r.state === 'over' ? t('Play again') : t('Start game')}</button>
          </Overlay>
        )}
      </ArcadeStage>
    </Workbench>
  );
}
