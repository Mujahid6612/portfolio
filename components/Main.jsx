import dynamic from "next/dynamic";
import Link from "next/link";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, useInView, useScroll, useTransform } from "framer-motion";
import { useReducedMotion } from "../lib/useReducedMotion";
import { FiArrowRight } from "react-icons/fi";
import { phoneScreens } from "../data/phoneScreens";
import { cn } from "../lib/utils";
import { SceneBoundary, usePointerTilt, useSceneMode, useSpinDrag } from "./three/support";
import { ShimmerLink } from "./ui/shimmer-button";
import { Spotlight } from "./ui/spotlight";

// Three.js is loaded in the browser only, after the text is on screen
const PhoneScene = dynamic(() => import("./hero/PhoneScene"), { ssr: false });

const SCREEN_TIME = 4500;

const Main = () => {
  const section = useRef(null);
  const anchor = useRef(null);
  const [pointer, trackPointer] = usePointerTilt(section);
  const [drag, dragHandlers] = useSpinDrag();
  const inView = useInView(section);
  const reduced = useReducedMotion();

  const [mode, fallBack] = useSceneMode();
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  // The name drifts up and fades as the hero scrolls away
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end start"] });
  const textY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : -140]);
  const textOpacity = useTransform(scrollYProgress, [0.15, 0.75], [1, reduced ? 1 : 0]);
  const current = phoneScreens[active];

  useEffect(() => {
    if (paused || reduced || !inView) return undefined;
    const id = setTimeout(() => setActive((i) => (i + 1) % phoneScreens.length), SCREEN_TIME);
    return () => clearTimeout(id);
  }, [active, paused, reduced, inView]);

  const handleReady = useCallback(() => setReady(true), []);

  return (
    <section
      id="home"
      ref={section}
      onPointerMove={trackPointer}
      className="relative isolate overflow-hidden lg:min-h-[100svh]"
    >
      <Spotlight className="-top-40 left-0 md:-top-20 md:left-60" fill="#7dffd6" />
      <div className={cn("absolute inset-0 -z-10 transition-opacity duration-1000", ready ? "opacity-100" : "opacity-0")}>
        {mode === "3d" && (
          <SceneBoundary onError={fallBack}>
            <PhoneScene
              active={active}
              anchorRef={anchor}
              drag={drag}
              pointer={pointer}
              reduced={reduced}
              running={inView}
              onReady={handleReady}
            />
          </SceneBoundary>
        )}
      </div>

      <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-x-10 px-5 pb-16 pt-32 lg:min-h-[100svh] lg:grid-cols-[1.15fr_1fr] lg:pb-10 lg:pt-24">
        <motion.div style={{ y: textY, opacity: textOpacity }}>
          <h1 className="text-[clamp(3.25rem,9vw,6.5rem)] leading-[0.92] text-white">Mujahid Ali</h1>
          <p className="mt-6 text-balance font-display text-2xl font-semibold leading-tight text-accent sm:text-[1.75rem]">
            Senior Software Engineer and Team Lead
          </p>
          <p className="mt-5 max-w-[34rem] text-lg leading-relaxed text-zinc-300">
            I build mobile and web apps with React Native, React and Next.js, and lead the teams that ship them.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href="/#projects" passHref>
              <ShimmerLink>View projects</ShimmerLink>
            </Link>
            <Link href="/resume">
              <a className="rounded-full border border-zinc-700 bg-ink/60 px-7 py-3.5 font-medium text-white transition-colors hover:border-accent hover:text-accent">
                Resume
              </a>
            </Link>
          </div>
        </motion.div>

        <div className="mt-12 lg:mt-0">
          <div
            ref={anchor}
            {...dragHandlers}
            className="relative mx-auto flex h-[26rem] w-full max-w-[22rem] cursor-grab touch-pan-y select-none items-center justify-center active:cursor-grabbing sm:h-[32rem] lg:h-[min(40rem,72svh)]"
          >
            {mode === "flat" && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={current.src}
                alt={`${current.name} app screen`}
                className="h-full rounded-[2.5rem] border-[6px] border-zinc-700"
                draggable={false}
              />
            )}
          </div>

          <div
            className="mt-4 flex flex-col items-center gap-3"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
          >
            <Link href={`/projects/${current.slug}`}>
              <a className="group flex items-center gap-2 rounded-full border border-line bg-panel/80 px-4 py-2 text-sm backdrop-blur transition-colors hover:border-accent">
                <span className="font-medium text-white">{current.name}</span>
                <span className="text-zinc-400">{current.note}</span>
                <FiArrowRight aria-hidden="true" className="text-accent transition-transform group-hover:translate-x-0.5" />
              </a>
            </Link>
            <div className="flex">
              {phoneScreens.map((s, i) => (
                <button
                  key={s.slug}
                  type="button"
                  aria-label={`Show ${s.name}`}
                  aria-pressed={i === active}
                  onClick={() => setActive(i)}
                  className="group rounded-full p-2"
                >
                  <span
                    className={cn(
                      "block h-1.5 rounded-full transition-all duration-300",
                      i === active ? "w-7 bg-accent" : "w-1.5 bg-zinc-600 group-hover:bg-zinc-400"
                    )}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Main;
