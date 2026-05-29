import { useGameStore } from '../../store/useGameStore';
import { ModalWrapper } from '../ModalWrapper';
import { MotionBtn } from '../MotionBtn';
import type { Difficulty } from '../../types';

const DIFFS: { value: Difficulty; label: string; desc: string }[] = [
  { value: 'easy',   label: '⚡ ЛЕГКО',  desc: '6 подсказок · без таймера' },
  { value: 'medium', label: '🎯 СРЕДНЕ', desc: '4 подсказки · без таймера' },
  { value: 'hard',   label: '🔥 СЛОЖНО', desc: '2 подсказки · таймер 10 мин' },
];

export function DifficultyScreen() {
  const { screen, difficulty, setDifficulty, startNewGame } = useGameStore();

  return (
    <ModalWrapper show={screen === 'difficulty'}>
      <h2 className="modal-title accent">🎮 СЛОЖНОСТЬ</h2>
      <div className="modal-actions">
        {DIFFS.map(d => (
          <MotionBtn
            key={d.value}
            className={`diff-btn ${d.value === difficulty ? 'selected' : ''}`}
            onClick={() => { setDifficulty(d.value); startNewGame(); }}
          >
            <span>{d.label}</span>
            <small>{d.desc}</small>
          </MotionBtn>
        ))}
      </div>
    </ModalWrapper>
  );
}
