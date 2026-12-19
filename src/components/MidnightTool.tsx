import { useState } from 'react';
import { Lightbulb, RotateCcw } from 'lucide-react';
import { store } from '../lib/browser';
import { celebrate } from '../lib/celebrate';
import { LEVELS, newHouse, solveHouse, toggle } from '../lib/holiday';
import { t } from '../lib/i18n';
import { Bonus, useBonus } from './Bonus';
import { Panel, Segmented, Stage, Workbench } from './kit';

/** Every window switches itself and its neighbours. All lit: fireworks. */
export default function MidnightTool() {
  const [open, setOpen] = useState(() => Math.min(LEVELS.length, Math.max(1, store.get('midnight-level', 1))));
  const [start, setStart] = useState(() => newHouse(open - 1));
  const [house, setHouse] = useState(start);
  const [hint, setHint] = useState(-1);
  const bonus = useBonus();
  const size = LEVELS[house.level], done = house.lit.every(Boolean), last = house.level === LEVELS.length - 1;

  const load = (level: number) => { const h = newHouse(level); setStart(h); setHouse(h); setHint(-1); };
  const press = (i: number) => {
    if (done) return;
    const lit = toggle(house.lit, size, i);
    setHouse({ ...house, lit, moves: house.moves + 1 }); setHint(-1);
    if (!lit.every(Boolean)) return;
    celebrate(60);
    if (!last && house.level + 2 > open) { setOpen(house.level + 2); store.set('midnight-level', house.level + 2); }
    if (house.level >= 4 && !bonus.found) setTimeout(bonus.reveal, 1200);
  };
  return (
    <Workbench controls={<>
      <Panel><div className="mk-score"><div><b>{house.moves}</b>{t('Moves')}</div><div><b>{start.par}</b>{t('Possible in')}</div><div><b>{house.lit.filter(Boolean).length}/{size * size}</b>{t('Lit')}</div></div></Panel>
      <Panel title={t('House')}>
        <Segmented label={t('House')} value={String(house.level + 1)} onChange={(v) => load(Number(v) - 1)} options={Array.from({ length: open }, (_, i) => ({ value: String(i + 1), label: String(i + 1) }))} />
        <div className="mk-actions">
          <button type="button" className="mk-btn mk-btn-quiet" disabled={!house.moves || done} onClick={() => { setHouse(start); setHint(-1); }}><RotateCcw size={16} />{t('Start over')}</button>
          <button type="button" className="mk-btn mk-btn-quiet" disabled={done} onClick={() => setHint(solveHouse(house.lit, size)?.[0] ?? -1)}><Lightbulb size={16} />{t('Hint')}</button>
        </div>
      </Panel>
      <Panel title={t('How to play')}><p>{t('Light every window before midnight. Each tap switches a window and the ones directly next to it, above and below. There are eight houses.')}</p></Panel>
      <Bonus {...bonus} game="Midnight on the Rhine" />
    </>}>
      <Stage className="mk-night">
        <div className="mk-house" style={{ '--n': size } as React.CSSProperties}>
          {house.lit.map((on, i) => <button key={i} type="button" className={`${on ? 'is-lit' : ''}${hint === i ? ' is-hint' : ''}`} aria-pressed={on} aria-label={t('Window row {r}, column {c}', { r: Math.floor(i / size) + 1, c: (i % size) + 1 })} onClick={() => press(i)} />)}
        </div>
        <svg className="mk-rhine" viewBox="0 0 600 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 12q25-10 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0V40H0z" /></svg>
        {done && <div className="mk-over" role="status"><strong>{last ? t('Happy new year!') : t('House {n} is lit', { n: house.level + 1 })}</strong><p>{t('{n} moves', { n: house.moves })}</p><button type="button" className="mk-btn mk-btn-go" onClick={() => load(last ? 0 : house.level + 1)}>{last ? t('Play again') : t('Next house')}</button></div>}
      </Stage>
    </Workbench>
  );
}
