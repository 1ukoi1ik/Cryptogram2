import { motion } from 'motion/react';
import type { ComponentProps } from 'react';

type Props = ComponentProps<'button'>;

export function MotionBtn({ children, ...props }: Props) {
  return (
    <motion.button
      {...(props as any)}
      whileTap={{ scale: 0.94 }}
      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
    >
      {children}
    </motion.button>
  );
}
