import { create } from 'zustand';
import type { Cell, Difficulty, GameScreen, GameState, Theme } from '../types';
import {
  getNewPhrase, buildCells, prefillStartingLetters,
  isLetterBlocked, isLetterGreen, checkWin,
  calculateScore, serializeGame, deserializeGame,
} from '../utils/gameLogic';
import { storage } from '../utils/storage';
import { sound } from '../sounds/soundManager';
import { DIFFICULTY_HINTS } from '../data/phrases';

interface GameStore extends GameState {
  solvedGroupsArr: number[];
  flashCells: Record<number, 'ok' | 'err'>;
  savedGame: ReturnType<typeof deserializeGame> | null;

  init(): void;
  startNewGame(): void;
  restoreGame(): void;
  selectCell(idx: number): void;
  inputLetter(letter: string): void;
  clearLetter(): void;
  useHint(): void;
  pauseGame(): void;
  resumeGame(): void;
  goToScreen(screen: GameScreen): void;
  toggleTheme(): void;
  toggleSound(): void;
  setDifficulty(d: Difficulty): void;
  timerTick(): void;
  getScore(): number;
  getProgress(): number;
  isBlocked(letter: string): boolean;
  isGreen(letter: string): boolean;
  _saveGame(): void;
  _advanceToNext(from: number, cells: Cell[]): void;
  _advanceToPrev(from: number, cells: Cell[]): void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  phrase: null,
  cells: [],
  numberMap: {},
  solvedGroups: new Set(),
  solvedGroupsArr: [],
  isCategoryRevealed: false,
  selIdx: -1,
  hintsLeft: 4,
  errorsLeft: 3,
  checkCount: 0,
  seconds: 0,
  difficulty: storage.load<Difficulty>('diff', 'medium'),
  gameOver: false,
  isPaused: false,
  theme: storage.load<Theme>('theme', 'dark'),
  screen: 'menu',
  highscore: storage.load<number>('highscore', 0),
  soundEnabled: storage.load<boolean>('sound', true),
  flashCells: {},
  savedGame: null,

  init() {
    sound.init();
    sound.enabled = storage.load<boolean>('sound', true);
    if (storage.load<number>('app_v', 0) < 3) {
      storage.save('highscore', 0);
      storage.clearSolvedPhrases();
      storage.save('solved', 0);
      storage.remove('game');
      storage.save('app_v', 3);
    }
    const theme = storage.load<Theme>('theme', 'dark');
    document.documentElement.setAttribute('data-theme', theme);
    const saved = storage.load<ReturnType<typeof serializeGame> | null>('game', null);
    const restoredGame = saved ? deserializeGame(saved) : null;
    set({ theme, savedGame: restoredGame, screen: 'menu' });
  },

  startNewGame() {
    const { difficulty } = get();
    let phrase = getNewPhrase(difficulty);
    if (!phrase) {
      storage.clearSolvedPhrases();
      phrase = getNewPhrase(difficulty);
    }
    if (!phrase) return;
    const { cells, numberMap } = buildCells(phrase);
    const prefilledGroups = prefillStartingLetters(cells, difficulty);
    const solvedGroupsSet = new Set<number>(prefilledGroups);
    set({
      phrase, cells, numberMap,
      solvedGroups: solvedGroupsSet,
      solvedGroupsArr: [...solvedGroupsSet],
      isCategoryRevealed: false,
      selIdx: -1,
      hintsLeft: DIFFICULTY_HINTS[difficulty] ?? 4,
      errorsLeft: 3,
      checkCount: 0,
      seconds: 0,
      gameOver: false,
      isPaused: false,
      screen: 'game',
      flashCells: {},
    });
    get()._saveGame();
  },

  restoreGame() {
    const { savedGame } = get();
    if (!savedGame) return;
    const solvedGroupsSet = new Set<number>();
    savedGame.cells.forEach(c => {
      if (c.isLetter) {
        const group = savedGame.cells.filter(x => x.isLetter && x.number === c.number);
        if (group.every(x => x.filled === x.upper)) solvedGroupsSet.add(c.number);
      }
    });
    set({
      ...savedGame,
      solvedGroups: solvedGroupsSet,
      solvedGroupsArr: [...solvedGroupsSet],
      gameOver: false,
      isPaused: false,
      screen: 'game',
      flashCells: {},
    });
  },

  selectCell(idx) {
    const { cells, gameOver } = get();
    if (gameOver) return;
    const c = cells[idx];
    if (!c?.isLetter) return;
    sound.play('click');
    set({ selIdx: idx });
  },

  inputLetter(letter) {
    const state = get();
    if (state.gameOver || state.selIdx < 0) return;
    const cells = [...state.cells];
    const c = { ...cells[state.selIdx] };
    if (!c.isLetter || c.locked) return;
    const upper = letter.toUpperCase();
    if (state.isBlocked(upper)) { sound.play('error'); return; }

    if (upper !== c.upper) {
      sound.play('error');
      c.filled = upper;
      cells[state.selIdx] = c;
      const newErrors = Math.max(0, state.errorsLeft - 1);
      const flash = { ...state.flashCells, [state.selIdx]: 'err' as const };
      set({ cells, errorsLeft: newErrors, flashCells: flash });
      get()._saveGame();
      setTimeout(() => {
        const cur = get();
        const updatedCells = [...cur.cells];
        const cell = { ...updatedCells[state.selIdx] };
        if (cell.filled === upper && upper !== cell.upper) cell.filled = '';
        updatedCells[state.selIdx] = cell;
        const f = { ...cur.flashCells };
        delete f[state.selIdx];
        set({ cells: updatedCells, flashCells: f });
        get()._saveGame();
      }, 1500);
      if (newErrors <= 0) setTimeout(() => set({ screen: 'defeat', gameOver: true }), 300);
      return;
    }

    sound.play('click');
    c.filled = upper;
    cells[state.selIdx] = c;
    const flash = { ...state.flashCells, [state.selIdx]: 'ok' as const };
    set({ cells, flashCells: flash });
    setTimeout(() => {
      const f = { ...get().flashCells };
      delete f[state.selIdx];
      set({ flashCells: f });
    }, 400);

    const solvedGroups = new Set(state.solvedGroups);
    const group = cells.filter(x => x.isLetter && x.number === c.number);
    if (group.every(x => x.filled === x.upper)) solvedGroups.add(c.number);
    set({ cells, solvedGroups, solvedGroupsArr: [...solvedGroups] });
    get()._saveGame();

    if (checkWin(cells)) {
      const score = get().getScore();
      const hs = storage.load<number>('highscore', 0);
      if (score > hs) storage.save('highscore', score);
      storage.addSolvedPhrase(state.phrase!.text);
      storage.save('solved', storage.load<number>('solved', 0) + 1);
      storage.remove('game');
      sound.play('win');
      set({ gameOver: true, screen: 'victory', highscore: Math.max(score, hs) });
      return;
    }
    get()._advanceToNext(state.selIdx, cells);
  },

  clearLetter() {
    const { cells, selIdx, gameOver } = get();
    if (gameOver || selIdx < 0) return;
    const c = cells[selIdx];
    if (!c?.isLetter || c.locked) return;
    if (c.filled) {
      const updated = [...cells];
      updated[selIdx] = { ...c, filled: '' };
      set({ cells: updated });
      get()._saveGame();
    } else {
      get()._advanceToPrev(selIdx, cells);
      const newSel = get().selIdx;
      if (newSel >= 0 && cells[newSel]?.filled && !cells[newSel].locked) {
        const updated = [...cells];
        updated[newSel] = { ...cells[newSel], filled: '' };
        set({ cells: updated });
        get()._saveGame();
      }
    }
  },

  useHint() {
    const state = get();
    if (state.gameOver || state.hintsLeft <= 0) return;
    sound.play('hint');

    if (!state.isCategoryRevealed) {
      set({ isCategoryRevealed: true, hintsLeft: state.hintsLeft - 1 });
      get()._saveGame();
      return;
    }

    const unrevealedCells = state.cells.filter(c => c.isLetter && !c.locked && c.filled !== c.upper);
    if (unrevealedCells.length === 0) return;
    const unknownCells = unrevealedCells.filter(c => {
      const group = state.cells.filter(x => x.isLetter && x.number === c.number);
      return !group.some(x => x.filled === x.upper);
    });
    const pool = unknownCells.length > 0 ? unknownCells : unrevealedCells;
    const target = pool[Math.floor(Math.random() * pool.length)];

    const cells = [...state.cells];
    cells[target.idx] = { ...target, filled: target.upper, locked: true };
    const solvedGroups = new Set(state.solvedGroups);
    const group = cells.filter(x => x.isLetter && x.number === target.number);
    if (group.every(x => x.filled === x.upper)) solvedGroups.add(target.number);

    const flash = { ...state.flashCells, [target.idx]: 'ok' as const };
    set({ cells, hintsLeft: state.hintsLeft - 1, solvedGroups, solvedGroupsArr: [...solvedGroups], flashCells: flash });
    setTimeout(() => {
      const f = { ...get().flashCells };
      delete f[target.idx];
      set({ flashCells: f });
    }, 500);
    get()._saveGame();
    if (checkWin(cells)) {
      const score = get().getScore();
      const hs = storage.load<number>('highscore', 0);
      if (score > hs) storage.save('highscore', score);
      storage.addSolvedPhrase(state.phrase!.text);
      storage.remove('game');
      sound.play('win');
      set({ gameOver: true, screen: 'victory', highscore: Math.max(score, hs) });
    }
  },

  pauseGame() {
    const { gameOver, cells } = get();
    if (gameOver || cells.length === 0) return;
    set({ isPaused: true, screen: 'pause' });
  },

  resumeGame() {
    set({ isPaused: false, screen: 'game' });
  },

  goToScreen(screen: GameScreen) {
    set({ screen });
  },

  toggleTheme() {
    const order: Theme[] = ['dark', 'light', 'amoled'];
    const { theme } = get();
    const next = order[(order.indexOf(theme) + 1) % order.length];
    document.documentElement.setAttribute('data-theme', next);
    storage.save('theme', next);
    set({ theme: next });
  },

  toggleSound() {
    const enabled = sound.toggle();
    storage.save('sound', enabled);
    set({ soundEnabled: enabled });
  },

  setDifficulty(d: Difficulty) {
    storage.save('diff', d);
    set({ difficulty: d });
  },

  timerTick() {
    const { gameOver, isPaused, seconds, difficulty } = get();
    if (gameOver || isPaused) return;
    const newSeconds = seconds + 1;
    set({ seconds: newSeconds });
    if (difficulty === 'hard' && newSeconds >= 600) {
      storage.remove('game');
      set({ gameOver: true, screen: 'defeat' });
    }
  },

  getScore() {
    const { seconds, difficulty, hintsLeft, errorsLeft, checkCount } = get();
    return calculateScore(seconds, difficulty, hintsLeft, errorsLeft, checkCount);
  },

  getProgress() {
    const { cells } = get();
    const total = cells.filter(c => c.isLetter).length;
    const filled = cells.filter(c => c.isLetter && c.filled === c.upper).length;
    return total > 0 ? filled / total : 0;
  },

  isBlocked(letter: string) {
    return isLetterBlocked(get().cells, letter);
  },

  isGreen(letter: string) {
    return isLetterGreen(get().cells, letter);
  },

  _advanceToNext(from: number, cells: Cell[]) {
    for (let i = from + 1; i < cells.length; i++) {
      if (cells[i].isLetter && !cells[i].locked && !cells[i].filled) { set({ selIdx: i }); return; }
    }
    for (let i = 0; i < from; i++) {
      if (cells[i].isLetter && !cells[i].locked && !cells[i].filled) { set({ selIdx: i }); return; }
    }
    set({ selIdx: -1 });
  },

  _advanceToPrev(from: number, cells: Cell[]) {
    for (let i = from - 1; i >= 0; i--) {
      if (cells[i].isLetter && !cells[i].locked) { set({ selIdx: i }); return; }
    }
  },

  _saveGame() {
    const state = get();
    if (state.gameOver || !state.phrase) { storage.remove('game'); return; }
    storage.save('game', serializeGame({
      phrase: state.phrase, cells: state.cells, numberMap: state.numberMap,
      selIdx: state.selIdx, hintsLeft: state.hintsLeft, errorsLeft: state.errorsLeft,
      checkCount: state.checkCount, seconds: state.seconds, difficulty: state.difficulty,
      isCategoryRevealed: state.isCategoryRevealed,
    }));
  },
}));
