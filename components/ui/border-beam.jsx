import React from "react";
import { motion } from "framer-motion";
import { cn } from "../../lib/utils";

/** Border Beam by Magic UI (21st.dev). Parent needs `relative` and a border radius. */
export const BorderBeam = ({ className, size = 120, duration = 8, delay = 0, colorFrom = "#00df9a", colorTo = "#b6ffe6" }) => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 motion-reduce:hidden rounded-[inherit] border border-transparent"
      style={{
        WebkitMask: "linear-gradient(transparent,transparent) padding-box, linear-gradient(#000,#000) border-box",
        WebkitMaskComposite: "source-in",
        maskComposite: "intersect",
      }}
    >
      <motion.div
        className={cn("absolute aspect-square", className)}
        style={{
          width: size,
          offsetPath: `rect(0 auto auto 0 round ${size}px)`,
          background: `linear-gradient(to left, ${colorFrom}, ${colorTo}, transparent)`,
        }}
        initial={{ offsetDistance: "0%" }}
        animate={{ offsetDistance: "100%" }}
        transition={{ repeat: Infinity, ease: "linear", duration, delay: -delay }}
      />
    </div>
  );
};
