import type { Variants } from 'framer-motion'

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2 } },
  exit:   { opacity: 0, transition: { duration: 0.15 } },
}

export const slideUp: Variants = {
  hidden:  { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] } },
  exit:    { opacity: 0, y: 8,  transition: { duration: 0.15 } },
}

export const slideInLeft: Variants = {
  hidden:  { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] } },
  exit:    { opacity: 0, x: -12, transition: { duration: 0.15 } },
}

export const slideInRight: Variants = {
  hidden:  { opacity: 0, x: 20 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] } },
  exit:    { opacity: 0, x: 12, transition: { duration: 0.15 } },
}

export const scaleIn: Variants = {
  hidden:  { opacity: 0, scale: 0.92 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] } },
  exit:    { opacity: 0, scale: 0.94, transition: { duration: 0.15 } },
}

export const modalBackdrop: Variants = {
  hidden:  { opacity: 0 },
  visible: { opacity: 1 },
  exit:    { opacity: 0 },
}

export const modalContent: Variants = {
  hidden:  { opacity: 0, scale: 0.95, y: 8 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] } },
  exit:    { opacity: 0, scale: 0.97, y: 4, transition: { duration: 0.18 } },
}

export const messageBubbleOwn: Variants = {
  hidden:  { opacity: 0, x: 16, scale: 0.96 },
  visible: { opacity: 1, x: 0,  scale: 1, transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] } },
}

export const messageBubbleOther: Variants = {
  hidden:  { opacity: 0, x: -16, scale: 0.96 },
  visible: { opacity: 1, x: 0,   scale: 1, transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] } },
}

export const chatItemVariant: Variants = {
  hidden:  { opacity: 0, x: -8 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.2 } },
  exit:    { opacity: 0, x: -8, transition: { duration: 0.15 } },
}

export const typingVariant: Variants = {
  hidden:  { opacity: 0, y: 4, scale: 0.9 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.2 } },
  exit:    { opacity: 0, y: 4, transition: { duration: 0.1 } },
}

export const staggerContainer: Variants = {
  visible: { transition: { staggerChildren: 0.04 } },
}

export const toastVariant: Variants = {
  hidden:  { opacity: 0, x: 60, scale: 0.96 },
  visible: { opacity: 1, x: 0,  scale: 1, transition: { duration: 0.28, ease: [0.16, 1, 0.3, 1] } },
  exit:    { opacity: 0, x: 60, scale: 0.96, transition: { duration: 0.2 } },
}

export const containerVariants: Variants = {
    hidden: {},
    show: {
        transition: {
            staggerChildren: 0.08,
        },
    },
};

export const itemVariants: Variants = {
    hidden: {
        opacity: 0,
        y: 14,
        filter: "blur(6px)",
    },
    show: {
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        transition: {
            duration: 0.35,
            ease: "easeOut",
        },
    },
};

export const errorVariants: Variants = {
    hidden: {
        opacity: 0,
        y: -8,
        scale: 0.95,
    },
    show: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: {
            type: "spring",
            stiffness: 350,
            damping: 22,
        },
    },
};