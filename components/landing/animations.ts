import { Variants } from "framer-motion";

// Standard professional easing tuples
export const easeOutQuad = [0.25, 0.46, 0.45, 0.94] as const;
export const easeOutCubic = [0.215, 0.61, 0.355, 1] as const;
export const easeInOutCubic = [0.645, 0.045, 0.355, 1] as const;

// Viewport configuration for scroll triggers
export const defaultViewport = {
  once: true,
  margin: "-60px",
};

// Fade in and slide up
export const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: (custom = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      delay: custom * 0.08,
      ease: easeOutCubic,
    },
  }),
};

// Pure fade in
export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: (custom = 0) => ({
    opacity: 1,
    transition: {
      duration: 0.45,
      delay: custom * 0.06,
      ease: easeOutQuad,
    },
  }),
};

// Container with staggered children
export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.09,
      delayChildren: 0.05,
    },
  },
};

// Subtle 2D card elevation variants
export const cardHoverVariants: Variants = {
  rest: { y: 0 },
  hover: {
    y: -4,
    transition: { duration: 0.2, ease: "easeOut" },
  },
};

// Accordion height expand/collapse
export const accordionVariants: Variants = {
  collapsed: {
    height: 0,
    opacity: 0,
    transition: { duration: 0.25, ease: easeInOutCubic },
  },
  open: {
    height: "auto",
    opacity: 1,
    transition: { duration: 0.3, ease: easeOutCubic },
  },
};

// Tab content switch animation (2D)
export const tabContentVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25, ease: easeOutCubic } },
  exit: { opacity: 0, y: -6, transition: { duration: 0.18, ease: "easeIn" } },
};
