import { useEffect, useState } from 'react';
import { bestMove, winningLine, type Board, type Mark } from '../lib/games';
import { celebrate } from '../lib/celebrate';
import { Bonus, useBonus } from './Bonus';
import { Panel, Segmented, Stage, Workbench } from './kit';
import { t } from '../lib/i18n';

type Opponent = 'friend' | 'easy' | 'hard';
const EMPTY: Board = Array(9).fill(null);

export default function TicTacToeTool() {
  const [board, setBoard] = useState<Board>(EMPTY);
  const [starter, setStarter] = useState<Mark>('X');
  const [opponent, setOpponent] = useState<Opponent>('friend');
  const [score, setScore] = useState({ X: 0, O: 0, draw: 0 });

  const bonus = useBonus();
  // Hidden bonus: three wins against the computer, or one draw against the unbeatable one.
  useEffect(() => {
    if (!bonus.found && ((opponent === 'easy' && score.X === 3) || (opponent === 'hard' && score.draw === 1))) { const t = setTimeout(bonus.reveal, 700); return () => clearTimeout(t); }
  }, [score, opponent]);

  const line = winningLine(board);
  const winner = line && board[line[0]];
  const moves = board.filter(Boolean).length;
  const over = !!winner || moves === 9;
  const turn: Mark = moves % 2 === 0 ? starter : starter === 'X' ? 'O' : 'X';
  const thinking = opponent !== 'friend' && turn === 'O' && !over;

  const play = (i: number, mark: Mark) => {
    if (board[i] || over) return;
    const next = board.with(i, mark);
    setBoard(next);
    const won = winningLine(next);
    if (won && (opponent === 'friend' || mark === 'X')) celebrate();
    if (won || next.every(Boolean)) setScore((s) => { const key = won ? mark : 'draw'; return { ...s, [key]: s[key] + 1 }; });
  };

  useEffect(() => {
    if (!thinking) return;
    const t = setTimeout(() => {
      const free = board.flatMap((v, i) => (v ? [] : [i]));
      play(opponent === 'easy' && Math.random() < 0.6 ? free[Math.floor(Math.random() * free.length)] : bestMove(board, 'O'), 'O');
    }, 450);
    return () => clearTimeout(t);
  }, [thinking, board, opponent]);

  const again = () => { setBoard(EMPTY); setStarter(starter === 'X' ? 'O' : 'X'); };
  const status = winner ? t('{player} wins', { player: winner }) : over ? t('Draw') : thinking ? t('Computer is thinking') : t('{player} to move', { player: turn });

  return (
    <Workbench
      controls={
        <>
          <Panel title={t('Opponent')}><Segmented label={t('Opponent')} value={opponent} onChange={(o) => { setOpponent(o); setBoard(EMPTY); setStarter('X'); setScore({ X: 0, O: 0, draw: 0 }); }} options={[{ value: 'friend', label: t('Friend') }, { value: 'easy', label: t('Easy') }, { value: 'hard', label: t('Unbeatable') }]} /></Panel>
          <Panel title={status}>
            <div className="mk-score"><div><b>{score.X}</b>X{opponent !== 'friend' && ` (${t('you')})`}</div><div><b>{score.O}</b>O</div><div><b>{score.draw}</b>{t('Draws')}</div></div>
            <button type="button" className={`mk-btn${over ? ' mk-btn-go' : ''}`} onClick={again} disabled={moves === 0}>{over ? t('Play again') : t('New round')}</button>
            <p className="mk-sr" aria-live="polite">{status}</p>
          </Panel>
          <Bonus {...bonus} game="Tic Tac Toe" />
        </>
      }
    >
      <Stage>
        <div className="mk-board mk-ttt">{board.map((m, i) => (
          <button key={i} type="button" className={line?.includes(i) ? 'is-win' : ''} disabled={!!m || over || thinking} aria-label={t('Row {r}, column {c}: {m}', { r: Math.floor(i / 3) + 1, c: (i % 3) + 1, m: m ?? t('empty') })} onClick={() => play(i, turn)} style={{ color: m === 'X' ? '#0F1115' : '#F37021' }}>{m}</button>))}
        </div>
      </Stage>
    </Workbench>
  );
}
