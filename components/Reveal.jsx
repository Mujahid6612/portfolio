import React from "react";
import { motion } from "framer-motion";

const from = {
  up: { y: 48, scale: 0.97 },
  left: { x: -56, rotate: -1.5 },
  right: { x: 56, rotate: 1.5 },
};

/** Moves content into place once, the first time it scrolls into view */
const Reveal = ({ children, className, delay = 0, direction = "up" }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, ...from[direction] }}
    whileInView={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }}
    viewport={{ once: true, margin: "0px 0px -80px" }}
    transition={{ duration: 0.8, delay, ease: [0.2, 0.7, 0.2, 1] }}
  >
    {children}
  </motion.div>
);

export default Reveal;
