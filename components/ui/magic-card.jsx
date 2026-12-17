import React from "react";
import { motion, useMotionTemplate, useMotionValue } from "framer-motion";
import { cn } from "../../lib/utils";

/** Magic Card by Magic UI (21st.dev): the border and surface light up under the cursor. */
export function MagicCard({ children, className, gradientSize = 260 }) {
  const mouseX = useMotionValue(-gradientSize);
  const mouseY = useMotionValue(-gradientSize);

  const border = useMotionTemplate`
    linear-gradient(#0d110f 0 0) padding-box,
    radial-gradient(${gradientSize}px circle at ${mouseX}px ${mouseY}px, #00df9a, #1e2522 100%) border-box
  `;
  const glow = useMotionTemplate`
    radial-gradient(${gradientSize}px circle at ${mouseX}px ${mouseY}px, rgba(0, 223, 154, 0.09), transparent 100%)
  `;

  return (
    <motion.div
      className={cn("group relative overflow-hidden rounded-2xl border border-transparent", className)}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        mouseX.set(e.clientX - rect.left);
        mouseY.set(e.clientY - rect.top);
      }}
      onPointerLeave={() => {
        mouseX.set(-gradientSize);
        mouseY.set(-gradientSize);
      }}
      style={{ background: border }}
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: glow }}
      />
      <div className="relative h-full">{children}</div>
    </motion.div>
  );
}
