import React, { useEffect, useMemo, useRef } from "react";
import { useAnimationFrame, useInView } from "framer-motion";
import { skillGroups } from "../../data/skills";
import { useReducedMotion } from "../../lib/useReducedMotion";
import { cn } from "../../lib/utils";
import { useSpinDrag } from "../three/support";

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

/**
 * Every skill as a point on a ball. They are placed from top to bottom in group
 * order, so each group is a ring that lights up when it is chosen.
 */
const SkillGlobe = ({ group }) => {
  const box = useRef(null);
  const words = useRef([]);
  const turn = useRef(0.4);
  const size = useRef(0);
  const [drag, dragHandlers] = useSpinDrag(0.008);
  const reduced = useReducedMotion();
  const inView = useInView(box, { margin: "100px 0px" });

  const points = useMemo(() => {
    const all = skillGroups.flatMap((g, i) => g.items.map((name) => ({ name, group: i })));
    return all.map((point, i) => {
      const y = 1 - ((i + 0.5) / all.length) * 2;
      const r = Math.sqrt(1 - y * y);
      return { ...point, x: Math.cos(i * GOLDEN_ANGLE) * r, y, z: Math.sin(i * GOLDEN_ANGLE) * r };
    });
  }, []);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      size.current = entry.contentRect.width / 2;
    });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  useAnimationFrame((_, delta) => {
    if (!inView || !size.current) return;
    if (!reduced && !drag.current.active) turn.current += Math.min(delta, 50) * 0.00016;
    const angle = turn.current + drag.current.y;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const radius = size.current * 0.8;
    points.forEach((p, i) => {
      const x = p.x * cos + p.z * sin;
      const back = p.z * cos - p.x * sin;
      // Lean the ball a little towards the reader
      const y = p.y * 0.96 - back * 0.26;
      const z = back * 0.96 + p.y * 0.26;
      const near = (z + 1) / 2;
      const scale = 0.62 + near * 0.5;
      const lit = group === null || p.group === group;
      const el = words.current[i];
      el.style.transform = `translate(-50%, -50%) translate3d(${x * radius}px, ${-y * radius}px, 0) scale(${scale})`;
      el.style.opacity = lit ? 0.18 + near * 0.82 : 0.05 + near * 0.13;
      el.style.zIndex = Math.round(near * 100);
    });
  });

  return (
    <div
      ref={box}
      aria-hidden="true"
      {...dragHandlers}
      className="relative mx-auto aspect-square w-full max-w-[34rem] cursor-grab touch-pan-y select-none active:cursor-grabbing"
    >
      <div className="absolute inset-[12%] rounded-full bg-[radial-gradient(circle_at_50%_45%,rgba(0,223,154,0.13),transparent_68%)]" />
      {points.map((p, i) => (
        <span
          key={p.name}
          ref={(el) => (words.current[i] = el)}
          className={cn(
            "absolute left-1/2 top-1/2 whitespace-nowrap font-display text-sm font-semibold opacity-0 transition-colors duration-300 sm:text-base",
            p.group === group ? "text-accent" : "text-white"
          )}
        >
          {p.name}
        </span>
      ))}
    </div>
  );
};

export default SkillGlobe;
