import { useReducer, useRef, useState } from 'react';
import { CAR_W, LANE_H, LANES, newDrive, ROAD_Y, stepDrive, steer, tourGoal, TOURS, VAN, type Drive } from '../lib/arcade';
import { store } from '../lib/browser';
import { celebrate } from '../lib/celebrate';
import { t } from '../lib/i18n';
import { Bonus, useBonus } from './Bonus';
import { Panel, Segmented, Workbench } from './kit';
import { ArcadeStage, FONT, Overlay, useGameKeys } from './kit/arcade';

const INK = '#1A1A1A', ORANGE = '#F37021', MINT = '#81D8D0';
const laneY = (lane: number) => ROAD_Y + (lane + 0.5) * LANE_H;

function vehicle(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string, front: 'left' | 'right') {
  c.fillStyle = INK;
  for (const wx of [x + 8, x + w - 20]) { c.fillRect(wx, y - h / 2 - 3, 12, 4); c.fillRect(wx, y + h / 2 - 1, 12, 4); }
  c.fillStyle = color; c.beginPath(); c.roundRect(x, y - h / 2, w, h, 6); c.fill();
  c.fillStyle = '#fff'; c.fillRect(front === 'right' ? x + w - 17 : x + 9, y - h / 2 + 5, 8, h - 10);
}

function paint(c: CanvasRenderingContext2D, width: number, d: Drive) {
  c.fillStyle = '#E9E9E9'; c.fillRect(0, 0, width, ROAD_Y); c.fillRect(0, ROAD_Y + LANES * LANE_H, width, 40);
  c.fillStyle = '#fff'; c.fillRect(0, ROAD_Y, width, LANES * LANE_H);
  c.fillStyle = INK; c.fillRect(0, ROAD_Y - 3, width, 3); c.fillRect(0, ROAD_Y + LANES * LANE_H, width, 3);
  c.fillStyle = '#B5B2B3';
  for (let x = -(d.dist % 130); x < width; x += 130) { c.fillRect(x + 20, 6, 70, 14); c.fillRect(x + 60, ROAD_Y + LANES * LANE_H + 12, 50, 12); }
  c.fillStyle = '#C9C7C8';
  for (let l = 1; l < LANES; l++) for (let x = -(d.dist % 60); x < width; x += 60) c.fillRect(x, ROAD_Y + l * LANE_H - 1.5, 30, 3);
  for (const g of d.goods) {
    const y = laneY(g.lane) - 12;
    c.fillStyle = g.hidden ? MINT : ORANGE; c.fillRect(g.x, y, 24, 24);
    c.strokeStyle = INK; c.lineWidth = 2.5; c.strokeRect(g.x, y, 24, 24);
    c.beginPath(); c.moveTo(g.x + 12, y); c.lineTo(g.x + 12, y + 24); c.moveTo(g.x, y + 12); c.lineTo(g.x + 24, y + 12); c.stroke();
  }
  for (const car of d.cars) vehicle(c, car.x, laneY(car.lane), CAR_W, 32, ['#5F5C5D', INK, '#8D8A8B'][car.tone], 'left');
  if (d.safe === 0 || Math.floor(d.safe * 8) % 2) {
    const y = laneY(d.pos);
    vehicle(c, VAN.x, y, VAN.w, VAN.h, ORANGE, 'right');
    c.fillStyle = INK; c.font = `900 25px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('&', VAN.x + 22, y + 2);
  }
}

export default function CourierTool() {
  const [open, setOpen] = useState(() => Math.min(TOURS, Math.max(1, store.get('courier-tour', 1))));
  const game = useRef(newDrive(open - 1));
  const [, redraw] = useReducer((n: number) => n + 1, 0);
  const bonus = useBonus();
  const d = game.current, running = d.state === 'running', goal = tourGoal(d.tour);

  const load = (tour: number, state: Drive['state']) => { game.current = { ...newDrive(tour, state), found: bonus.found }; redraw(); };
  const start = () => {
    if (d.state === 'paused') { d.state = 'running'; redraw(); } else load(d.state === 'cleared' ? d.tour + 1 : d.state === 'won' ? 0 : d.tour, 'running');
  };
  const pause = () => { if (game.current.state === 'running') { game.current.state = 'paused'; redraw(); } };
  const tick = (dt: number, width: number) => {
    const g = game.current, before = `${g.parcels}/${g.lives}/${g.state}`, had = g.found, was = g.state;
    stepDrive(g, dt, width);
    if (g.found && !had) { if (g.state === 'running') g.state = 'paused'; bonus.reveal(); }
    if (was === 'running' && g.state === 'cleared' && g.tour + 2 > open) { setOpen(g.tour + 2); store.set('courier-tour', g.tour + 2); }
    if (was === 'running' && (g.state === 'cleared' || g.state === 'won')) celebrate();
    if (was === 'running' && g.state === 'won' && !bonus.found) bonus.reveal();
    if (`${g.parcels}/${g.lives}/${g.state}` !== before) redraw();
  };
  useGameKeys((key, down) => {
    const up = key === 'ArrowUp' || key === 'w', dn = key === 'ArrowDown' || key === 's';
    if (up || dn) { if (down) steer(game.current, up ? -1 : 1); return running; }
    if ((key === ' ' || key === 'p') && down) { if (running) pause(); else start(); return true; }
    return false;
  }, pause);

  const title = { ready: t('Tour {n}', { n: d.tour + 1 }), running: '', paused: t('Paused'), over: t('The van needs a garage'), cleared: t('Tour {n} delivered', { n: d.tour + 1 }), won: t('All tours delivered!') }[d.state];
  const action = { ready: t('Drive off'), running: '', paused: t('Continue'), over: t('Try tour {n} again', { n: d.tour + 1 }), cleared: t('Start tour {n}', { n: d.tour + 2 }), won: t('Start again at tour 1') }[d.state];

  return (
    <Workbench
      controls={
        <>
          <Panel><div className="mk-score"><div><b>{d.parcels}/{goal}</b>{t('Parcels')}</div><div><b>{d.lives}</b>{t('Lives')}</div></div></Panel>
          <Panel title={t('Tour')}>
            <Segmented label={t('Tour')} value={String(d.tour + 1)} onChange={(v) => load(Number(v) - 1, 'ready')} options={Array.from({ length: open }, (_, i) => ({ value: String(i + 1), label: String(i + 1) }))} />
            <p className="mk-hint">{open < TOURS ? t('Deliver a tour to unlock the next one. There are five.') : t('All five tours are unlocked.')}</p>
          </Panel>
          <Panel title={t('How to play')}><p>{t('Change lanes with the up and down arrow keys. On a phone, tap above or below the van. Collect the orange parcels and avoid the traffic.')}</p></Panel>
          <Bonus {...bonus} game="City Courier" />
        </>
      }
    >
      <ArcadeStage running={running} tick={tick} draw={(c, w) => paint(c, w, game.current)} label={t('{name}, parcels {n} of {m}', { name: t('City Courier'), n: d.parcels, m: goal })} onPress={(share) => steer(game.current, share * 300 < laneY(game.current.lane) ? -1 : 1)}>
        {!running && <Overlay title={title}>{d.state === 'ready' && <p>{t('Collect {n} parcels.', { n: goal })}</p>}<button type="button" className="mk-btn mk-btn-go" onClick={start}>{action}</button></Overlay>}
      </ArcadeStage>
    </Workbench>
  );
}
