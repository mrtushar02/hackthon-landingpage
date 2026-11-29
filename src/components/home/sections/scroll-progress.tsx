"use client";

import { motion, useScroll, useSpring } from "framer-motion";

/**
 * Fixed scroll-progress hairline at the very top of the page.
 * Gradient pink → purple → blue, 2px tall, no glow.
 */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 30,
    mass: 0.4,
  });

  return (
    <motion.div
      aria-hidden
      className="fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-gradient-to-r from-neon-pink via-electric-purple to-electric-blue"
      style={{ scaleX }}
    />
  );
}
