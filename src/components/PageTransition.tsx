/*
  PageTransition
  --------------
  Per-route motion shell. Pages mount with a soft upward fade,
  unmount with a fade down. AnimatePresence in App.tsx drives the
  enter/exit pairing.

  Apply `data-page` to the root of any page that needs custom motion
  to override these defaults at the page level.
*/
import { motion } from 'framer-motion';

const variants = {
  initial: { opacity: 0, y: 24, filter: 'blur(8px)' },
  enter:   { opacity: 1, y: 0,  filter: 'blur(0px)' },
  exit:    { opacity: 0, y: -16, filter: 'blur(6px)' },
};

const transition = {
  duration: 0.55,
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
};

export default function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      data-page
      variants={variants}
      initial="initial"
      animate="enter"
      exit="exit"
      transition={transition}
      style={{ position: 'relative', zIndex: 1, minHeight: '100svh' }}
    >
      {children}
    </motion.div>
  );
}
