import dynamic from "next/dynamic";
import Link from "next/link";
import React, { useCallback, useRef, useState } from "react";
import { motion, useInView, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { useReducedMotion } from "../lib/useReducedMotion";
import { FiArrowRight } from "react-icons/fi";
import { laptopScreens } from "../data/laptopScreens";
import { cn } from "../lib/utils";
import { SceneBoundary, usePointerTilt, useSceneMode, useSpinDrag } from "./three/support";
import TextReveal from "./ui/text-reveal";

const LaptopScene = dynamic(() => import("./hero/LaptopScene"), { ssr: false });

const COUNT = laptopScreens.length;

/**
 * The page stays in place while the laptop opens and steps through the websites.
 * With reduced motion the section does not pin, and the list works as buttons.
 */
const WebShowcase = () => {
  const section = useRef(null);
  const stage = useRef(null);
  const anchor = useRef(null);
  const [pointer, trackPointer] = usePointerTilt(stage);
  const [drag, dragHandlers] = useSpinDrag(0.008);
  const reduced = useReducedMotion();
  const near = useInView(section, { margin: "300px 0px", once: true });
  const inView = useInView(section, { margin: "100px 0px" });

  const [mode, fallBack] = useSceneMode();
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(0);

  const { scrollYProgress: entering } = useScroll({ target: section, offset: ["start 75%", "start start"] });
  const { scrollYProgress: pinned } = useScroll({ target: section, offset: ["start start", "end end"] });
  const barHeight = useTransform(pinned, (v) => `${Math.min(1, v) * 100}%`);

  useMotionValueEvent(pinned, "change", (v) => {
    if (!reduced) setActive(Math.min(COUNT - 1, Math.max(0, Math.floor(v * COUNT))));
  });

  const show = (i) => {
    if (reduced) {
      setActive(i);
      return;
    }
    const el = section.current;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + ((i + 0.5) / COUNT) * (el.offsetHeight - window.innerHeight), behavior: "smooth" });
  };

  const handleReady = useCallback(() => setReady(true), []);
  const current = laptopScreens[active];

  return (
    <section
      id="websites"
      ref={section}
      style={{ "--pin": `${100 + COUNT * 45}svh` }}
      className="relative h-[var(--pin)] motion-reduce:h-auto"
    >
      <div
        ref={stage}
        onPointerMove={trackPointer}
        className="sticky top-0 isolate flex h-[100svh] items-center overflow-hidden motion-reduce:relative motion-reduce:h-auto motion-reduce:py-24"
      >
        <div
          className={cn("absolute inset-0 -z-10 transition-opacity duration-700", ready ? "opacity-100" : "opacity-0")}
        >
          {mode === "3d" && near && (
            <SceneBoundary onError={fallBack}>
              <LaptopScene
                active={active}
                anchorRef={anchor}
                opening={entering}
                drag={drag}
                pointer={pointer}
                reduced={reduced}
                running={inView}
                onReady={handleReady}
              />
            </SceneBoundary>
          )}
        </div>

        <div className="mx-auto grid w-full max-w-6xl gap-x-12 gap-y-6 px-5 pt-16 lg:grid-cols-[minmax(0,21rem)_1fr] lg:items-center">
          <div>
            <TextReveal as="h2" className="text-4xl leading-[1.05] text-white sm:text-5xl" text="Websites and admin panels" />
            <p className="mt-4 text-lg leading-relaxed text-zinc-400">
              Stores, marketing sites and the portals teams use behind the apps.
            </p>

            {/* Wide screens: the full list, filling up as the page scrolls */}
            <div className="relative mt-9 hidden pl-5 lg:block">
              <div aria-hidden="true" className="absolute inset-y-1 left-0 w-0.5 overflow-hidden rounded-full bg-line">
                <motion.div style={{ height: barHeight }} className="w-full bg-accent motion-reduce:hidden" />
              </div>
              <ul className="space-y-1">
                {laptopScreens.map((s, i) => (
                  <li key={s.name}>
                    <button
                      type="button"
                      aria-pressed={i === active}
                      onClick={() => show(i)}
                      className="block w-full rounded-lg px-3 py-2 text-left"
                    >
                      <span
                        className={cn(
                          "block font-display text-xl font-semibold transition-colors duration-300",
                          i === active ? "text-white" : "text-zinc-500 hover:text-zinc-300"
                        )}
                      >
                        {s.name}
                      </span>
                      <span
                        className={cn(
                          "grid transition-all duration-500",
                          i === active ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                        )}
                      >
                        <span className="overflow-hidden text-sm text-zinc-400">{s.note}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div>
            <div
              ref={anchor}
              {...dragHandlers}
              className="relative flex h-[min(17rem,38svh)] w-full cursor-grab touch-pan-y select-none items-center justify-center active:cursor-grabbing sm:h-[26rem] lg:h-[min(34rem,68svh)]"
            >
              {mode === "flat" && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={current.src}
                  alt={`${current.name} screen`}
                  className="max-h-full rounded-xl border-[6px] border-zinc-700"
                  draggable={false}
                />
              )}
            </div>
            <div className="mt-2 flex flex-col items-center gap-3">
              <Link href={`/projects/${current.slug}`}>
                <a className="group flex max-w-full items-center gap-2 rounded-full border border-line bg-panel/80 px-4 py-2 text-sm backdrop-blur transition-colors hover:border-accent">
                  <span className="font-medium text-white lg:hidden">{current.name}</span>
                  <span className="hidden font-medium text-white lg:inline">View project</span>
                  <FiArrowRight aria-hidden="true" className="text-accent transition-transform group-hover:translate-x-0.5" />
                </a>
              </Link>
              <p className="text-center text-sm text-zinc-400 lg:hidden">{current.note}</p>
              <div className="flex lg:hidden">
                {laptopScreens.map((s, i) => (
                  <button
                    key={s.name}
                    type="button"
                    aria-label={`Show ${s.name}`}
                    aria-pressed={i === active}
                    onClick={() => show(i)}
                    className="rounded-full p-2"
                  >
                    <span
                      className={cn(
                        "block h-1.5 rounded-full transition-all duration-300",
                        i === active ? "w-7 bg-accent" : "w-1.5 bg-zinc-600"
                      )}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WebShowcase;
