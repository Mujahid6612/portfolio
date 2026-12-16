import React from "react";
import { motion } from "framer-motion";
import { cn } from "../../lib/utils";

/** Words rise into place one after another when the heading scrolls into view */
const TextReveal = ({ as = "h2", text, className }) => {
  const Tag = motion[as];
  return (
    <Tag
      className={cn(className)}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, margin: "0px 0px -80px" }}
      transition={{ staggerChildren: 0.06 }}
    >
      {text.split(" ").map((word, i) => (
        // The padding keeps letters like g and y from being cut off
        <React.Fragment key={`${word}${i}`}>
          <span className="-mb-[0.18em] inline-block overflow-hidden pb-[0.18em] align-bottom">
            <motion.span
              className="inline-block"
              variants={{ hidden: { y: "110%" }, shown: { y: 0 } }}
              transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1] }}
            >
              {word}
            </motion.span>
          </span>{" "}
        </React.Fragment>
      ))}
    </Tag>
  );
};

export default TextReveal;
