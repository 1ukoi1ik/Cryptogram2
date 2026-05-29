import { useGameStore } from '../../store/useGameStore';
import { ModalWrapper } from '../ModalWrapper';
import { MotionBtn } from '../MotionBtn';

export function HowToPlayScreen() {
  const { screen, goToScreen } = useGameStore();

  return (
    <ModalWrapper show={screen === 'howtoplay'}>
      <h2 className="modal-title accent">❓ КАК ИГРАТЬ</h2>
      <p className="modal-body">Каждое число — это буква. Одинаковые числа — одинаковые буквы. Раскрой всю фразу!</p>
      <div className="modal-sep" />
      <p className="modal-body accent">💡 Подсказки</p>
      <p className="modal-body dim">Первая подсказка раскрывает категорию. Остальные — одну букву.</p>
      <div className="modal-sep" />
      <p className="modal-body accent">❤️ Ошибки</p>
      <p className="modal-body dim">Допусти 3 ошибки — и игра окончена.</p>
      <div className="modal-sep" />
      <p className="modal-body accent">⚙ Сложность</p>
      <p className="modal-body dim">{'Лёгко: 6 подсказок\nСредне: 4 подсказки\nСложно: 2 подсказки + таймер 10 мин'}</p>
      <div className="modal-actions">
        <MotionBtn className="modal-btn primary" onClick={() => goToScreen('difficulty')}>▶ НАЧАТЬ ИГРУ</MotionBtn>
        <MotionBtn className="modal-btn" onClick={() => goToScreen('menu')}>◀ НАЗАД</MotionBtn>
      </div>
    </ModalWrapper>
  );
}
