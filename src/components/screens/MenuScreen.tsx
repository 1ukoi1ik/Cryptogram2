import { useGameStore } from '../../store/useGameStore';
import { ModalWrapper } from '../ModalWrapper';
import { MotionBtn } from '../MotionBtn';

export function MenuScreen() {
  const { screen, savedGame, restoreGame, goToScreen } = useGameStore();

  return (
    <ModalWrapper show={screen === 'menu'}>
      <div className="menu-logo">КРИПТО</div>
      <div className="menu-sub">Расшифруй зашифрованную фразу</div>
      <div className="modal-actions">
        {savedGame ? (
          <>
            <MotionBtn className="modal-btn primary" onClick={restoreGame}>▶ ПРОДОЛЖИТЬ</MotionBtn>
            <MotionBtn className="modal-btn" onClick={() => goToScreen('difficulty')}>🔄 НОВАЯ ИГРА</MotionBtn>
          </>
        ) : (
          <MotionBtn className="modal-btn primary" onClick={() => goToScreen('difficulty')}>▶ НАЧАТЬ ИГРУ</MotionBtn>
        )}
        <MotionBtn className="modal-btn" onClick={() => goToScreen('howtoplay')}>❓ КАК ИГРАТЬ</MotionBtn>
        <MotionBtn className="modal-btn" onClick={() => goToScreen('settings')}>⚙ НАСТРОЙКИ</MotionBtn>
      </div>
    </ModalWrapper>
  );
}
