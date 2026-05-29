import { motion, AnimatePresence } from 'motion/react';
import type { Variants } from 'motion/react';
import type { ReactNode } from 'react';

const overlayVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
};

const modalVariants: Variants = {
  hidden: { opacity: 0, scale: 0.92, y: 16 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring', stiffness: 380, damping: 26 } },
  exit: { opacity: 0, scale: 0.94, y: 8, transition: { duration: 0.15, ease: [0.4, 0, 1, 1] } },
};

interface Props {
  show: boolean;
  children: ReactNode;
}

export function ModalWrapper({ show, children }: Props) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="modal-overlay"
          variants={overlayVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          <motion.div
            className="modal"
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
