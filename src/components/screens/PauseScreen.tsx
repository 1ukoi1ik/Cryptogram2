import { useGameStore } from '../../store/useGameStore';
import { ModalWrapper } from '../ModalWrapper';
import { MotionBtn } from '../MotionBtn';

export function PauseScreen() {
  const { screen, resumeGame, goToScreen } = useGameStore();

  return (
    <ModalWrapper show={screen === 'pause'}>
      <h2 className="modal-title accent">⏸ ПАУЗА</h2>
      <p className="modal-body dim">Игра приостановлена</p>
      <div className="modal-actions">
        <MotionBtn className="modal-btn primary" onClick={resumeGame}>▶ ПРОДОЛЖИТЬ</MotionBtn>
        <MotionBtn className="modal-btn" onClick={() => goToScreen('menu')}>🏠 ГЛАВНОЕ МЕНЮ</MotionBtn>
      </div>
    </ModalWrapper>
  );
}
