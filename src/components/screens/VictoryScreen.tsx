import { motion, AnimatePresence } from 'motion/react';
import { useGameStore } from '../../store/useGameStore';
import { Confetti } from '../Confetti';
import { MotionBtn } from '../MotionBtn';

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};

const item = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 400, damping: 28 } },
};

export function VictoryScreen() {
  const { screen, phrase, seconds, highscore, goToScreen, getScore } = useGameStore();

  const score = getScore();
  const m = String(Math.floor(seconds / 60)).padStart(2, '0');
  const s = String(seconds % 60).padStart(2, '0');
  const isNewHS = score >= highscore;

  return (
    <>
      <AnimatePresence>{screen === 'victory' && <Confetti active />}</AnimatePresence>
      <AnimatePresence>
        {screen === 'victory' && (
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.2 } }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
          >
            <motion.div
              className="modal"
              variants={stagger}
              initial="hidden"
              animate="visible"
            >
              <motion.h2 variants={item} className="modal-title green">🎉 ПОБЕДА</motion.h2>
              {phrase && (
                <>
                  <motion.div variants={item} className="modal-quote">{phrase.text}</motion.div>
                  <motion.div variants={item} className="modal-author">— {phrase.author}</motion.div>
                </>
              )}
              <motion.div variants={item} className="modal-stat">
                <span>⏱ {m}:{s}</span>
                <span>⭐ {score}</span>
              </motion.div>
              {isNewHS && (
                <motion.div
                  variants={item}
                  className="modal-badge"
                  animate={{ scale: [1, 1.08, 1] }}
                  transition={{ delay: 0.6, duration: 0.4, ease: 'easeInOut' }}
                >
                  🏆 НОВЫЙ РЕКОРД!
                </motion.div>
              )}
              <motion.div variants={item} className="modal-actions">
                <MotionBtn className="modal-btn primary" onClick={() => goToScreen('difficulty')}>▶ ДАЛЕЕ</MotionBtn>
                <MotionBtn className="modal-btn" onClick={() => goToScreen('menu')}>🏠 ГЛАВНОЕ МЕНЮ</MotionBtn>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
