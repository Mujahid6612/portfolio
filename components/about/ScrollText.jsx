import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useReducedMotion } from "../../lib/useReducedMotion";

const Word = ({ progress, range, children, accent }) => {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return (
    <>
      <motion.span style={{ opacity }} className={accent ? "text-accent" : undefined}>
        {children}
      </motion.span>{" "}
    </>
  );
};

/** A statement whose words light up as you scroll. Wrap a phrase in *stars* to colour it. */
const ScrollText = ({ text, className }) => {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 45%"] });

  let accent = false;
  const words = text.split(" ").map((raw) => {
    if (raw.startsWith("*")) accent = true;
    const word = { text: raw.replace(/\*/g, ""), accent };
    if (/\*\W*$/.test(raw)) accent = false;
    return word;
  });

  return (
    <p ref={ref} className={className}>
      {words.map((word, i) =>
        reduced ? (
          <span key={i} className={word.accent ? "text-accent" : undefined}>
            {word.text}{" "}
          </span>
        ) : (
          <Word
            key={i}
            progress={scrollYProgress}
            range={[i / words.length, (i + 1.5) / words.length]}
            accent={word.accent}
          >
            {word.text}
          </Word>
        )
      )}
    </p>
  );
};

export default ScrollText;
