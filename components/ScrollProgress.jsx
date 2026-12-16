import React from "react";
import { motion, useScroll, useSpring } from "framer-motion";

/** Thin line at the top of the window that fills as the page scrolls */
const ScrollProgress = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="no-print fixed inset-x-0 top-0 z-[110] h-0.5 origin-left bg-accent"
    />
  );
};

export default ScrollProgress;
