import { useGameStore } from '../store/useGameStore';

export function CategoryLine() {
  const { screen, phrase, isCategoryRevealed, hintsLeft, useHint } = useGameStore();
  if (screen !== 'game' || (!isCategoryRevealed && hintsLeft <= 0)) return null;

  const label = 'ПОДСКАЗКА';
  const category = phrase?.cat?.toUpperCase() ?? '';

  return (
    <div className="category-line">
      {isCategoryRevealed
        ? category.split('').map((ch, i) => (
            <div key={i} className="cat-char-cell revealed">{ch}</div>
          ))
        : label.split('').map((ch, i) => (
            <div key={i} className="cat-char-cell placeholder">{ch}</div>
          ))
      }
      {hintsLeft > 0 && (
        <span
          className="hint-bulb glow"
          title={`Подсказки: ${hintsLeft}`}
          onClick={useHint}
          role="button"
          aria-label={`Использовать подсказку (${hintsLeft} осталось)`}
        >
          💡
        </span>
      )}
    </div>
  );
}
