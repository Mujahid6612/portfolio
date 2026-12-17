import dynamic from "next/dynamic";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, useInView, useScroll } from "framer-motion";
import { workExperience } from "../../data/workExperience";
import { useReducedMotion } from "../../lib/useReducedMotion";
import { cn } from "../../lib/utils";
import { SceneBoundary, usePointerTilt, useSceneMode } from "../three/support";
import SectionHeading from "../SectionHeading";

const StackScene = dynamic(() => import("./StackScene"), { ssr: false });

const line = { hidden: { opacity: 0, x: 32 }, shown: { opacity: 1, x: 0 } };

/** A stack of blocks, one per job. The block of the job you are reading slides out. */
const CareerStack = () => {
  const section = useRef(null);
  const stage = useRef(null);
  const list = useRef(null);
  const [pointer, trackPointer] = usePointerTilt(stage);
  const reduced = useReducedMotion();
  const near = useInView(stage, { margin: "0px 0px -15% 0px", once: true });
  const inView = useInView(stage, { margin: "100px 0px" });
  const { scrollYProgress: progress } = useScroll({ target: list, offset: ["start center", "end center"] });
  const [mode, fallBack] = useSceneMode();
  const [active, setActive] = useState(0);

  // The job that crosses the middle of the window is the open one
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(Number(e.target.dataset.index))),
      { rootMargin: "-45% 0px -54% 0px" }
    );
    Array.from(list.current.children).forEach((job) => observer.observe(job));
    return () => observer.disconnect();
  }, []);

  const goTo = useCallback((i) => {
    setActive(i);
    const job = list.current.children[i];
    const top = job.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top - Math.max(96, (window.innerHeight - job.offsetHeight) / 2) });
  }, []);

  return (
    <section ref={section} id="experience" className="border-t border-line">
      <div className="mx-auto max-w-6xl px-5 py-24 md:py-32">
        <SectionHeading title="Experience">In-house roles and client engagements since 2021, newest first.</SectionHeading>
        <div className={cn("grid gap-x-16", mode !== "flat" && "lg:grid-cols-[minmax(0,29rem)_1fr]")}>
          {mode !== "flat" && (
            <div
              ref={stage}
              onPointerMove={trackPointer}
              className="-mx-5 -mt-6 mb-6 h-[22rem] sm:mx-0 lg:sticky lg:top-24 lg:m-0 lg:h-[min(44rem,calc(100svh-8rem))]"
            >
              {mode === "3d" && near && (
                <SceneBoundary onError={fallBack}>
                  <StackScene
                    active={active}
                    progress={progress}
                    pointer={pointer}
                    reduced={reduced}
                    running={inView}
                    onSelect={goTo}
                  />
                </SceneBoundary>
              )}
            </div>
          )}
          <ol ref={list} className="lg:pb-[12svh]">
            {workExperience.map((job, i) => (
              <li
                key={`${job.company}-${job.duration}`}
                data-index={i}
                className="border-t border-line py-10 first:border-t-0 first:pt-0 lg:py-14 lg:first:pt-14"
              >
                <motion.div
                  initial="hidden"
                  whileInView="shown"
                  viewport={{ once: true, margin: "0px 0px -100px" }}
                  transition={{ staggerChildren: 0.08 }}
                >
                  <motion.p variants={line} transition={{ duration: 0.6 }} className="text-sm tabular-nums text-accent">
                    {job.duration.replace(" - ", " – ")}
                  </motion.p>
                  <motion.h3
                    variants={line}
                    transition={{ duration: 0.6 }}
                    className="mt-2 text-2xl leading-tight text-white sm:text-3xl"
                  >
                    {job.company}
                  </motion.h3>
                  <motion.p variants={line} transition={{ duration: 0.6 }} className="mt-2 text-lg font-medium text-white">
                    {job.role}
                  </motion.p>
                  <motion.p variants={line} transition={{ duration: 0.6 }} className="mt-1 text-sm text-zinc-400">
                    {job.location}
                  </motion.p>
                  <ul className="mt-5 max-w-[62ch] space-y-3 leading-relaxed text-zinc-300">
                    {job.responsibilities.map((text) => (
                      <motion.li
                        key={text}
                        variants={line}
                        transition={{ duration: 0.6 }}
                        className="relative pl-5 before:absolute before:left-0 before:top-[0.7em] before:h-px before:w-2.5 before:bg-accent"
                      >
                        {text}
                      </motion.li>
                    ))}
                  </ul>
                </motion.div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

export default CareerStack;
