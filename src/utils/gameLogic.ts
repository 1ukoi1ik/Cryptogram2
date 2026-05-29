import { ALPHA, PHRASES, DIFFICULTY_HINTS } from '../data/phrases';
import { storage } from './storage';
import type { Cell, Difficulty, Phrase, SavedGame } from '../types';

export function getNewPhrase(difficulty: Difficulty): Phrase | null {
  const solved = storage.getSolvedPhrases();
  let pool = PHRASES.filter(p => {
    if (solved.includes(p.text)) return false;
    const len = p.text.replace(/[^а-яёА-ЯЁ]/g, '').length;
    if (difficulty === 'easy') return len <= 28;
    if (difficulty === 'medium') return len >= 15 && len <= 50;
    return len >= 25;
  });
  if (pool.length === 0) pool = PHRASES.filter(p => !solved.includes(p.text));
  if (pool.length === 0) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function buildCells(phrase: Phrase): { cells: Cell[]; numberMap: Record<string, number> } {
  const txt = phrase.text;
  const unique = [...new Set(txt.toUpperCase().split('').filter(c => ALPHA.includes(c)))];
  const n = unique.length;
  let nums: number[];
  let attempts = 0;
  do {
    nums = Array.from({ length: n }, (_, i) => i + 1);
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [nums[i], nums[j]] = [nums[j], nums[i]];
    }
    attempts++;
  } while (attempts < 200 && unique.some((l, i) => nums[i] === ALPHA.indexOf(l) + 1));

  const numberMap: Record<string, number> = {};
  unique.forEach((l, i) => { numberMap[l] = nums[i]; });

  const cells: Cell[] = [];
  for (let i = 0; i < txt.length; i++) {
    const ch = txt[i];
    const upper = ch.toUpperCase();
    const isLetter = ALPHA.includes(upper);
    cells.push({ char: ch, upper, isLetter, number: isLetter ? numberMap[upper] : 0, filled: '', locked: false, idx: i });
  }
  return { cells, numberMap };
}

export function prefillStartingLetters(cells: Cell[], difficulty: Difficulty): Set<number> {
  const letterCells = cells.filter(c => c.isLetter);
  const total = letterCells.length;
  if (total === 0) return new Set();
  const pct = difficulty === 'easy' ? 0.3 : difficulty === 'medium' ? 0.2 : 0.1;
  const count = Math.max(1, Math.ceil(total * pct));
  const uniqueLetters = [...new Set(letterCells.map(c => c.upper))];
  const targetCount = Math.min(count, uniqueLetters.length);
  const letters = [...uniqueLetters];
  const chosen: string[] = [];
  while (chosen.length < targetCount && letters.length > 0) {
    const idx = Math.floor(Math.random() * letters.length);
    chosen.push(letters.splice(idx, 1)[0]);
  }
  const selectedIdxs = new Set<number>();
  const prefilledGroups = new Set<number>();
  chosen.forEach(letter => {
    const candidates = cells
      .map((c, i) => ({ c, i }))
      .filter(x => x.c.isLetter && x.c.upper === letter)
      .filter(x => !selectedIdxs.has(x.i - 1) && !selectedIdxs.has(x.i) && !selectedIdxs.has(x.i + 1));
    if (candidates.length === 0) return;
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    pick.c.filled = pick.c.upper;
    pick.c.locked = true;
    const groupCells = cells.filter(c => c.isLetter && c.number === pick.c.number);
    if (groupCells.every(c => c.filled)) prefilledGroups.add(pick.c.number);
    selectedIdxs.add(pick.i);
    selectedIdxs.add(pick.i - 1);
    selectedIdxs.add(pick.i + 1);
  });
  return prefilledGroups;
}

export function isLetterBlocked(cells: Cell[], letter: string): boolean {
  const total = cells.filter(c => c.isLetter && c.upper === letter);
  if (total.length === 0) return false;
  return total.every(c => c.filled === letter);
}

export function isLetterGreen(cells: Cell[], letter: string): boolean {
  const total = cells.filter(c => c.isLetter && c.upper === letter);
  if (total.length === 0) return false;
  const correct = total.filter(c => c.filled === letter);
  return correct.length > 0 && correct.length < total.length;
}

export function checkWin(cells: Cell[]): boolean {
  return cells.filter(c => c.isLetter).every(c => c.filled === c.upper);
}

export function calculateScore(seconds: number, difficulty: Difficulty, hintsLeft: number, errorsLeft: number, checkCount: number): number {
  const base = 1000;
  const speedBonus = Math.max(0, 500 - seconds);
  const maxHints = DIFFICULTY_HINTS[difficulty] || 3;
  const hintPenalty = Math.max(0, maxHints - hintsLeft) * 50;
  const errorPenalty = (3 - Math.max(0, errorsLeft)) * 100;
  let checkPenalty = checkCount * 30;
  if (difficulty === 'easy') checkPenalty = 0;
  if (difficulty === 'hard') checkPenalty = checkCount * 60;
  const mult = difficulty === 'easy' ? 1 : difficulty === 'medium' ? 1.5 : 2;
  return Math.max(0, Math.round((base + speedBonus - hintPenalty - errorPenalty - checkPenalty) * mult));
}

export function serializeGame(state: {
  phrase: Phrase; cells: Cell[]; numberMap: Record<string, number>;
  selIdx: number; hintsLeft: number; errorsLeft: number; checkCount: number;
  seconds: number; difficulty: Difficulty; isCategoryRevealed: boolean;
}): SavedGame {
  return {
    phraseIdx: PHRASES.indexOf(state.phrase),
    cells: state.cells.map(c => ({ filled: c.filled, locked: c.locked })),
    numberMap: state.numberMap,
    selIdx: state.selIdx,
    hintsLeft: state.hintsLeft,
    errorsLeft: state.errorsLeft,
    checkCount: state.checkCount,
    seconds: state.seconds,
    difficulty: state.difficulty,
    isCategoryRevealed: state.isCategoryRevealed,
  };
}

export function deserializeGame(saved: SavedGame): {
  phrase: Phrase; cells: Cell[]; numberMap: Record<string, number>;
  selIdx: number; hintsLeft: number; errorsLeft: number; checkCount: number;
  seconds: number; difficulty: Difficulty; isCategoryRevealed: boolean;
} | null {
  const phrase = PHRASES[saved.phraseIdx];
  if (!phrase) return null;
  const txt = phrase.text;
  const cells: Cell[] = [];
  for (let i = 0; i < txt.length; i++) {
    const ch = txt[i];
    const upper = ch.toUpperCase();
    const isLetter = ALPHA.includes(upper);
    cells.push({
      char: ch, upper, isLetter,
      number: isLetter ? saved.numberMap[upper] : 0,
      filled: saved.cells[i]?.filled ?? '',
      locked: saved.cells[i]?.locked ?? false,
      idx: i,
    });
  }
  return {
    phrase, cells, numberMap: saved.numberMap,
    selIdx: saved.selIdx ?? -1,
    hintsLeft: saved.hintsLeft,
    errorsLeft: saved.errorsLeft ?? 3,
    checkCount: saved.checkCount ?? 0,
    seconds: saved.seconds ?? 0,
    difficulty: saved.difficulty ?? 'medium',
    isCategoryRevealed: saved.isCategoryRevealed ?? false,
  };
}
