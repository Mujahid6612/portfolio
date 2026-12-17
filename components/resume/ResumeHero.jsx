import dynamic from "next/dynamic";
import React, { useCallback, useRef, useState } from "react";
import { motion, useInView, useScroll } from "framer-motion";
import { FiDownload, FiMapPin } from "react-icons/fi";
import { contactLinks, externalProps } from "../../data/contactLinks";
import { resumePages, resumePdf, resumeProfile } from "../../data/resumeProfile";
import { useReducedMotion } from "../../lib/useReducedMotion";
import { cn } from "../../lib/utils";
import { SceneBoundary, usePointerTilt, useSceneMode, useSpinDrag } from "../three/support";
import { ShimmerLink } from "../ui/shimmer-button";
import TextReveal from "../ui/text-reveal";

const PaperScene = dynamic(() => import("./PaperScene"), { ssr: false });

const links = contactLinks.filter((l) => l.label !== "WhatsApp");

const item = { hidden: { opacity: 0, y: 24 }, shown: { opacity: 1, y: 0 } };
const ease = { duration: 0.7, ease: [0.2, 0.7, 0.2, 1] };

/** The real resume pages in 3D: they unroll on arrival and roll up on the way out */
const ResumeHero = () => {
  const section = useRef(null);
  const anchor = useRef(null);
  const [pointer, trackPointer] = usePointerTilt(section);
  const [drag, dragHandlers] = useSpinDrag();
  const reduced = useReducedMotion();
  const inView = useInView(section);
  const { scrollYProgress: leaving } = useScroll({ target: anchor, offset: ["center 45%", "end start"] });

  const [mode, fallBack] = useSceneMode();
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(0);
  const handleReady = useCallback(() => setReady(true), []);

  return (
    <section id="top" ref={section} onPointerMove={trackPointer} className="relative isolate overflow-hidden">
      <div className={cn("absolute inset-0 -z-10 transition-opacity duration-500", ready ? "opacity-100" : "opacity-0")}>
        {mode === "3d" && (
          <SceneBoundary onError={fallBack}>
            <PaperScene
              active={active}
              anchorRef={anchor}
              drag={drag}
              pointer={pointer}
              leaving={leaving}
              reduced={reduced}
              running={inView}
              onReady={handleReady}
            />
          </SceneBoundary>
        )}
      </div>
      <div className="mx-auto grid max-w-6xl items-center gap-x-14 gap-y-12 px-5 pb-20 pt-28 lg:min-h-[100svh] lg:grid-cols-[1.1fr_1fr] lg:pb-12 lg:pt-24">
        <motion.div initial="hidden" animate="shown" transition={{ staggerChildren: 0.09, delayChildren: 0.15 }}>
          <TextReveal as="h1" className="text-5xl leading-[0.95] text-white sm:text-7xl" text={resumeProfile.name} />
          <motion.p
            variants={item}
            transition={ease}
            className="text-balance mt-5 font-display text-2xl font-semibold leading-tight text-accent"
          >
            {resumeProfile.title.replace(" · ", " and ")}
          </motion.p>
          <motion.p variants={item} transition={ease} className="mt-5 max-w-[36rem] text-lg leading-relaxed text-zinc-300">
            {resumeProfile.summary}
          </motion.p>
          <motion.div variants={item} transition={ease} className="mt-8">
            <ShimmerLink href={resumePdf} download>
              <FiDownload aria-hidden="true" className="mr-2.5" size={18} />
              Download PDF
            </ShimmerLink>
          </motion.div>
          <motion.ul variants={item} transition={ease} className="mt-10 grid gap-x-8 gap-y-3 border-t border-line pt-7 sm:grid-cols-2">
            {links.map(({ label, value, href, Icon, external }) => (
              <li key={label} className="min-w-0">
                <a
                  href={href}
                  aria-label={`${label}: ${value}`}
                  {...externalProps(external)}
                  className="inline-flex max-w-full items-center gap-3 text-zinc-300 transition-colors hover:text-accent"
                >
                  <Icon aria-hidden="true" size={18} className="shrink-0 text-accent" />
                  <span className="truncate">{value}</span>
                </a>
              </li>
            ))}
            <li className="flex items-center gap-3">
              <FiMapPin aria-hidden="true" size={18} className="shrink-0 text-accent" />
              {resumeProfile.location}
            </li>
          </motion.ul>
        </motion.div>

        <div>
          <div
            ref={anchor}
            {...dragHandlers}
            className="relative mx-auto flex h-[26rem] w-full max-w-[26rem] cursor-grab touch-pan-y select-none items-center justify-center active:cursor-grabbing sm:h-[34rem] lg:h-[min(40rem,74svh)] lg:max-w-none"
          >
            {mode === "flat" && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={resumePages[active]}
                alt={`Resume page ${active + 1}`}
                className="h-full -rotate-1 rounded-sm"
                draggable={false}
              />
            )}
          </div>
          <div role="group" aria-label="Resume page" className="relative mt-5 flex justify-center">
            <div className="flex rounded-full border border-line bg-panel/80 p-1 backdrop-blur">
              {resumePages.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  aria-pressed={i === active}
                  onClick={() => setActive(i)}
                  className={cn(
                    "relative rounded-full px-5 py-2 text-sm font-medium transition-colors",
                    i === active ? "text-black" : "text-zinc-300 hover:text-white"
                  )}
                >
                  {i === active && (
                    <motion.span layoutId="resume-page" className="absolute inset-0 rounded-full bg-accent" transition={{ duration: 0.35 }} />
                  )}
                  <span className="relative">Page {i + 1}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ResumeHero;
