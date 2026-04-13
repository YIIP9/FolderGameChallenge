/** Shared motion presets for Link Inspector (motion/react) */
export const springSnappy = {
  type: "spring",
  stiffness: 420,
  damping: 32,
} as const;

export const springSoft = {
  type: "spring",
  stiffness: 280,
  damping: 26,
} as const;

export const screenTransition = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: springSoft,
} as const;

export const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.06,
    },
  },
} as const;

export const staggerItem = {
  hidden: { opacity: 0, y: 14 },
  show: {
    opacity: 1,
    y: 0,
    transition: springSnappy,
  },
} as const;
