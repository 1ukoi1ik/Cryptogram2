import { useGameStore } from '../../store/useGameStore';
import { ModalWrapper } from '../ModalWrapper';
import { MotionBtn } from '../MotionBtn';

export function DefeatScreen() {
  const { screen, phrase, difficulty, seconds, goToScreen } = useGameStore();

  const isTimeout = difficulty === 'hard' && seconds >= 600;

  return (
    <ModalWrapper show={screen === 'defeat'}>
      <h2 className="modal-title red">{isTimeout ? '⏰ ВРЕМЯ ВЫШЛО' : '❌ ИГРА ОКОНЧЕНА'}</h2>
      {!isTimeout && <p className="modal-body dim">3 ошибки — жизни закончились</p>}
      {phrase && (
        <>
          <div className="modal-quote">{phrase.text}</div>
          <div className="modal-author">— {phrase.author}</div>
        </>
      )}
      <div className="modal-actions">
        <MotionBtn className="modal-btn primary" onClick={() => goToScreen('difficulty')}>🔄 НОВАЯ ИГРА</MotionBtn>
        <MotionBtn className="modal-btn" onClick={() => goToScreen('menu')}>🏠 ГЛАВНОЕ МЕНЮ</MotionBtn>
      </div>
    </ModalWrapper>
  );
}
