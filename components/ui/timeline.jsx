import React, { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

/** Timeline by Aceternity UI (21st.dev): sticky headings and a line that fills as you scroll. */
export const Timeline = ({ data }) => {
  const ref = useRef(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setHeight(entry.contentRect.height));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 60%", "end 60%"] });
  const beamHeight = useTransform(scrollYProgress, [0, 1], [0, height]);

  return (
    <ol ref={ref} className="relative">
      {data.map((item) => (
        <li key={item.key} className="relative pb-14 pl-10 last:pb-0 md:grid md:grid-cols-[17rem_1fr] md:gap-12 md:pb-20 md:pl-14">
          <div className="self-start md:sticky md:top-32">
            <span
              aria-hidden="true"
              className="absolute left-0 top-1.5 flex h-4 w-4 items-center justify-center rounded-full border border-line bg-ink md:-left-14"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            </span>
            {item.heading}
          </div>
          <div className="mt-4 md:mt-0">{item.content}</div>
        </li>
      ))}
      <div aria-hidden="true" className="absolute bottom-0 left-[7px] top-2 -z-10 w-0.5 overflow-hidden bg-line">
        <motion.div style={{ height: beamHeight }} className="w-0.5 bg-gradient-to-b from-accent/30 to-accent" />
      </div>
    </ol>
  );
};
