import { useEffect } from 'react';
import { motion } from 'motion/react';
import { KB_ROWS } from '../data/phrases';
import { useGameStore } from '../store/useGameStore';

export function Keyboard() {
  const { screen, inputLetter, clearLetter, isBlocked, isGreen } = useGameStore();

  useEffect(() => {
    if (screen !== 'game') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); clearLetter(); return; }
      if (e.key.length === 1) {
        const upper = e.key.toUpperCase();
        if (/[А-ЯЁ]/.test(upper)) { e.preventDefault(); inputLetter(upper); }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [screen, inputLetter, clearLetter]);

  if (screen !== 'game') return null;

  return (
    <div className="keyboard" aria-label="Клавиатура">
      {KB_ROWS.map((row, ri) => (
        <div key={ri} className="kb-row">
          {row.map(letter => {
            const blocked = isBlocked(letter);
            const green = isGreen(letter);
            let cls = 'kb-key';
            if (blocked) cls += ' blocked';
            else if (green) cls += ' green';
            return (
              <motion.button
                key={letter}
                className={cls}
                data-letter={letter}
                aria-label={letter}
                disabled={blocked}
                whileTap={blocked ? {} : { scale: 0.88 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                onPointerUp={e => { e.preventDefault(); inputLetter(letter); }}
              >
                {letter}
              </motion.button>
            );
          })}
          {ri === KB_ROWS.length - 1 && (
            <motion.button
              className="kb-key bksp"
              aria-label="Удалить"
              whileTap={{ scale: 0.88 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              onPointerUp={e => { e.preventDefault(); clearLetter(); }}
            >
              ⌫
            </motion.button>
          )}
        </div>
      ))}
    </div>
  );
}
