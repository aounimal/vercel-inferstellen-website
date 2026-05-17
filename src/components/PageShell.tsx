/*
  PageShell
  ---------
  Shared visual frame for non-home pages. Renders a tall header band
  (with eyebrow + title) and slots `children` below. Animated reveal
  on mount via Framer Motion.

  Designed to look intentional even when the page body is still empty.
*/
import { motion } from 'framer-motion';

interface Props {
  eyebrow?: string;
  title: string;
  intro?: string;
  children?: React.ReactNode;
}

export default function PageShell({ eyebrow, title, intro, children }: Props) {
  return (
    <div className="section-pad pt-40 md:pt-48">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-5xl"
      >
        {eyebrow && (
          <div className="text-[11px] uppercase tracking-[0.22em] text-white/40 mb-5">
            {eyebrow}
          </div>
        )}
        <h1 className="text-5xl md:text-7xl lg:text-8xl font-display font-semibold">
          {title}
        </h1>
        {intro && (
          <p className="mt-8 max-w-2xl text-lg md:text-xl leading-relaxed text-white/70">
            {intro}
          </p>
        )}
      </motion.div>

      {children && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="mt-20"
        >
          {children}
        </motion.div>
      )}
    </div>
  );
}
