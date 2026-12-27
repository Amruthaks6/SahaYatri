import { motion } from 'framer-motion';

export const SAHAYATRI_EASE = [0.22, 1, 0.36, 1];

const PAGE_VARIANTS = {
  home: {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.38, ease: SAHAYATRI_EASE },
  },
  discover: {
    initial: { opacity: 0, x: 14 },
    animate: { opacity: 1, x: 0 },
    transition: { duration: 0.32, ease: SAHAYATRI_EASE },
  },
  transit: {
    initial: { opacity: 0, x: -14 },
    animate: { opacity: 1, x: 0 },
    transition: { duration: 0.32, ease: SAHAYATRI_EASE },
  },
  map: {
    initial: { opacity: 0, scale: 0.985 },
    animate: { opacity: 1, scale: 1 },
    transition: { duration: 0.3, ease: SAHAYATRI_EASE },
  },
  workspace: {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.28, ease: SAHAYATRI_EASE },
  },
};

export function PageTransition({ variant = 'workspace', children, className = '' }) {
  const cfg = PAGE_VARIANTS[variant] || PAGE_VARIANTS.workspace;
  return (
    <motion.div
      initial={cfg.initial}
      animate={cfg.animate}
      transition={cfg.transition}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ScrollReveal({ children, className = '', delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.42, delay, ease: SAHAYATRI_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerGrid({ children, className = '' }) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: { staggerChildren: 0.045 },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerCard({ children, className = '' }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 12 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.34, ease: SAHAYATRI_EASE },
        },
      }}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.99 }}
      transition={{ duration: 0.2, ease: SAHAYATRI_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function GentleAlert({ children, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.22, ease: SAHAYATRI_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
