import { useRef, useLayoutEffect } from 'react';
import { useGameStore } from '../store/useGameStore';
import type { Cell } from '../types';

interface Word { cells: Cell[]; }

function buildWords(cells: Cell[]): Word[] {
  const words: Word[] = [];
  let cur: Cell[] = [];
  for (const c of cells) {
    if (c.char === ' ') { if (cur.length) words.push({ cells: cur }); cur = []; }
    else cur.push(c);
  }
  if (cur.length) words.push({ cells: cur });
  return words;
}

export function GameBoard() {
  const { cells, selIdx, solvedGroupsArr, flashCells, screen, selectCell } = useGameStore();
  const boardRef = useRef<HTMLDivElement>(null);
  const solvedSet = new Set(solvedGroupsArr);

  useLayoutEffect(() => {
    const board = boardRef.current;
    if (!board || cells.length === 0) return;

    let rafId = 0;

    const resize = () => {
      const playArea = board.closest('.play-area');
      if (!playArea) return;
      const catEl = playArea.querySelector('.category-line') as HTMLElement | null;
      const kbEl = playArea.querySelector('.keyboard') as HTMLElement | null;
      const playH = (playArea as HTMLElement).getBoundingClientRect().height;
      const catH = catEl?.getBoundingClientRect().height ?? 0;
      const kbH = kbEl?.getBoundingClientRect().height ?? 0;
      const availH = Math.max(0, playH - catH - kbH);
      const availW = board.clientWidth;
      if (availH < 30 || availW < 30) return;

      const words = buildWords(cells);
      if (words.length === 0) return;

      let lo = 60, hi = 480, best = lo;
      while (lo <= hi) {
        const mid = Math.floor((lo + hi) / 2);
        if (cellsFit(mid / 10, words, availW, availH)) { best = mid; lo = mid + 1; }
        else hi = mid - 1;
      }
      applyCellSize(best / 10, board);
    };

    const scheduleResize = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(resize);
    };

    scheduleResize();

    const ro = new ResizeObserver(scheduleResize);
    const playArea = board.closest('.play-area');
    if (playArea) ro.observe(playArea);
    ro.observe(document.documentElement);

    window.addEventListener('resize', scheduleResize);
    window.addEventListener('orientationchange', scheduleResize);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('resize', scheduleResize);
      window.removeEventListener('orientationchange', scheduleResize);
    };
  }, [cells.length, screen]);

  if (screen !== 'game') return null;
  const words = buildWords(cells);
  const selCell = selIdx >= 0 ? cells[selIdx] : null;

  return (
    <div className="game-board" ref={boardRef}>
        {words.map((word, wi) => (
          <div key={wi} className="word" style={{ animationDelay: `${wi * 0.04}s` }}>
            {word.cells.map(c => {
              if (!c.isLetter) {
                return <div key={c.idx} className="char-punct">{c.char}</div>;
              }
              const isSel = c.idx === selIdx;
              const isHl = !isSel && selCell?.number === c.number && c.isLetter;
              const isSolved = solvedSet.has(c.number);
              const flash = flashCells[c.idx];
              let cls = 'char-card';
              if (isSel) cls += ' selected';
              else if (isHl) cls += ' highlighted';
              if (c.locked) cls += ' locked';
              if (isSolved) cls += ' solved';
              if (flash === 'ok') cls += ' flash-ok';
              if (flash === 'err') cls += ' flash-err';
              return (
                <div
                  key={c.idx}
                  className={cls}
                  data-idx={c.idx}
                  data-number={c.number}
                  onPointerUp={e => { e.preventDefault(); selectCell(c.idx); }}
                  role="button"
                  aria-label={`Позиция ${c.number}`}
                >
                  <div className="char-number">{isSolved ? '' : c.number}</div>
                  <div className="char-cell">{c.filled}</div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
  );
}

/* ── sizing helpers (same binary-search logic as original) ── */

function cellsFit(cs: number, words: Word[], availW: number, availH: number): boolean {
  const cardW = cs + 4;
  const inGap = Math.max(1, Math.round(cs * 0.07));
  const punctW = Math.max(6, Math.round(cs * 0.45));
  const colGap = Math.max(4, Math.round(cs * 0.4));
  const rowGap = Math.max(2, Math.round(cs * 0.18));
  const wordMB = Math.max(2, Math.round(cs * 0.18));
  const bPad = Math.max(4, Math.round(cs * 0.3));
  const spaceW = Math.max(6, Math.round(cs * 0.5));
  const innerW = availW - bPad * 2;

  const wordWidths = words.map(w => {
    let wid = 0;
    w.cells.forEach((c, ci) => {
      wid += c.isLetter ? cardW : punctW;
      if (ci < w.cells.length - 1) wid += inGap;
    });
    return wid;
  });

  if (Math.max(...wordWidths) > innerW) return false;

  const flexItems: number[] = [];
  wordWidths.forEach((ww, wi) => {
    if (wi > 0) flexItems.push(spaceW);
    flexItems.push(ww);
  });

  let curX = 0, rows = 1;
  flexItems.forEach((itemW, i) => {
    if (i === 0) curX = itemW;
    else if (curX + colGap + itemW > innerW) { rows++; curX = itemW; }
    else curX += colGap + itemW;
  });

  const cellH = cs + 2;
  const cardInnerGap = Math.max(2, Math.round(cs * 0.09));
  const cardH = cellH * 2 + cardInnerGap;
  const totalH = rows * (cardH + wordMB) + Math.max(0, rows - 1) * rowGap + bPad * 2;
  return totalH <= availH;
}

function applyCellSize(cs: number, board: HTMLElement) {
  const bw = (cs <= 18 ? 1 : cs <= 24 ? 1.5 : 2) + 'px';
  const fs = Math.max(6, cs - 4) + 'px';
  const inGap = Math.max(1, Math.round(cs * 0.07)) + 'px';
  const colGap = Math.max(4, Math.round(cs * 0.4)) + 'px';
  const rowGap = Math.max(2, Math.round(cs * 0.18)) + 'px';
  const wordMB = Math.max(2, Math.round(cs * 0.18)) + 'px';
  const punctW = Math.max(6, Math.round(cs * 0.45)) + 'px';
  const spaceW = Math.max(6, Math.round(cs * 0.5)) + 'px';
  const cardInnerGapPx = Math.max(2, Math.round(cs * 0.09));
  const cellH = (cs + 2) + 'px';
  const cardH = ((cs + 2) * 2 + cardInnerGapPx) + 'px';
  const bPad = Math.max(4, Math.round(cs * 0.3)) + 'px';

  board.style.gap = `${rowGap} ${colGap}`;
  board.style.padding = bPad;

  board.querySelectorAll<HTMLElement>('.char-card').forEach(el => { el.style.width = (cs + 4) + 'px'; el.style.gap = cardInnerGapPx + 'px'; });
  const fsNum = Math.max(5, Math.round(cs * 0.55)) + 'px';
  board.querySelectorAll<HTMLElement>('.char-number').forEach(el => {
    el.style.width = cs + 'px'; el.style.height = cellH;
    el.style.lineHeight = cellH; el.style.fontSize = fsNum; el.style.borderWidth = bw;
  });
  board.querySelectorAll<HTMLElement>('.char-cell').forEach(el => {
    el.style.width = cs + 'px'; el.style.height = cellH;
    el.style.fontSize = fs; el.style.borderWidth = bw;
  });
  board.querySelectorAll<HTMLElement>('.word').forEach(el => {
    el.style.gap = inGap; el.style.marginBottom = wordMB;
  });
  board.querySelectorAll<HTMLElement>('.char-punct').forEach(el => {
    el.style.width = punctW; el.style.height = cardH; el.style.fontSize = fs;
  });
  board.querySelectorAll<HTMLElement>('.char-space').forEach(el => {
    el.style.width = spaceW; el.style.height = cardH;
  });
}
