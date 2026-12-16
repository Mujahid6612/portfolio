import React, { useEffect, useRef } from "react";
import { useInView, useMotionValue, useSpring } from "framer-motion";
import { useReducedMotion } from "../../lib/useReducedMotion";
import { cn } from "../../lib/utils";

/** Number Ticker by Magic UI (21st.dev). The real value is in the HTML, so it also reads without JavaScript. */
export function NumberTicker({ value, className }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const motionValue = useMotionValue(0);
  const spring = useSpring(motionValue, { damping: 40, stiffness: 120 });
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (inView && !reduced) motionValue.set(value);
  }, [inView, reduced, motionValue, value]);

  useEffect(
    () =>
      spring.on("change", (latest) => {
        if (ref.current) ref.current.textContent = String(Math.round(latest));
      }),
    [spring]
  );

  return (
    <span ref={ref} className={cn("inline-block tabular-nums", className)}>
      {value}
    </span>
  );
}
