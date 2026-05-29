import { useGameStore } from '../store/useGameStore';
import { Hearts } from './Hearts';

export function Header() {
  const { seconds, difficulty, theme, soundEnabled, screen,
    pauseGame, toggleTheme, toggleSound } = useGameStore();

  const m = String(Math.floor(seconds / 60)).padStart(2, '0');
  const s = String(seconds % 60).padStart(2, '0');
  const diffLabel = { easy: 'ЛЕГКО', medium: 'СРЕДНЕ', hard: 'СЛОЖНО' }[difficulty];

  if (screen !== 'game') return null;

  return (
    <header className="header">
      <div className="hstat">⏱ {m}:{s}</div>
      <Hearts />
      <div className="hstat diff-label">{diffLabel}</div>
      <div
        className="pause-group"
        onClick={() => { pauseGame(); }}
        role="button"
        aria-label="Пауза"
      >
        <div className="pause-cell">⏸ ПАУЗА</div>
      </div>
      <button className="hbtn" onClick={toggleTheme} aria-label="Тема">
        {theme === 'dark' ? '☀' : theme === 'light' ? '⬛' : '🌙'}
      </button>
      <button className="hbtn" onClick={toggleSound} aria-label="Звук">
        {soundEnabled ? '🔊' : '🔇'}
      </button>
    </header>
  );
}
