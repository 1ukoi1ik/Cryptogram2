export type Difficulty = 'easy' | 'medium' | 'hard';
export type Theme = 'dark' | 'light' | 'amoled';
export type GameScreen = 'menu' | 'game' | 'victory' | 'defeat' | 'pause' | 'howtoplay' | 'settings' | 'difficulty';

export interface Phrase {
  text: string;
  author: string;
  cat: string;
}

export interface Cell {
  char: string;
  upper: string;
  isLetter: boolean;
  number: number;
  filled: string;
  locked: boolean;
  idx: number;
}

export interface SavedGame {
  phraseIdx: number;
  cells: Array<{ filled: string; locked: boolean }>;
  numberMap: Record<string, number>;
  selIdx: number;
  hintsLeft: number;
  errorsLeft: number;
  checkCount: number;
  seconds: number;
  difficulty: Difficulty;
  isCategoryRevealed: boolean;
}

export interface GameState {
  phrase: Phrase | null;
  cells: Cell[];
  numberMap: Record<string, number>;
  solvedGroups: Set<number>;
  isCategoryRevealed: boolean;
  selIdx: number;
  hintsLeft: number;
  errorsLeft: number;
  checkCount: number;
  seconds: number;
  difficulty: Difficulty;
  gameOver: boolean;
  isPaused: boolean;
  theme: Theme;
  screen: GameScreen;
  highscore: number;
  soundEnabled: boolean;
}
