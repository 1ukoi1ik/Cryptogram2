import { useGameStore } from '../../store/useGameStore';
import { ModalWrapper } from '../ModalWrapper';
import { MotionBtn } from '../MotionBtn';

export function SettingsScreen() {
  const { screen, theme, soundEnabled, toggleTheme, toggleSound, goToScreen } = useGameStore();

  const themeLabel = { dark: '🌙 Тёмная', light: '☀ Светлая', amoled: '⬛ AMOLED' }[theme];

  return (
    <ModalWrapper show={screen === 'settings'}>
      <h2 className="modal-title accent">⚙ НАСТРОЙКИ</h2>
      <p className="modal-body dim">Настройки сохраняются и доступны во время игры</p>
      <div className="modal-actions" style={{ marginTop: 12 }}>
        <MotionBtn className="modal-btn" onClick={toggleSound}>
          {soundEnabled ? '🔊 ЗВУК ВКЛ' : '🔇 ЗВУК ВЫКЛ'}
        </MotionBtn>
        <MotionBtn className="modal-btn" onClick={toggleTheme}>
          🎨 Тема: {themeLabel}
        </MotionBtn>
        <div className="modal-sep" />
        <MotionBtn className="modal-btn primary" onClick={() => goToScreen('menu')}>◀ НАЗАД</MotionBtn>
      </div>
    </ModalWrapper>
  );
}
