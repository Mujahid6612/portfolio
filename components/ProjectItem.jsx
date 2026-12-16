import Image from "next/image";
import Link from "next/link";
import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useReducedMotion } from "../lib/useReducedMotion";
import { FiArrowUpRight } from "react-icons/fi";
import { CardContainer, CardItem } from "./ui/3d-card";

/** Cover picture that moves a little slower than the page */
const ParallaxCover = ({ project }) => {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);
  return (
    <div ref={ref} className="absolute inset-0">
      <motion.div style={reduced ? undefined : { y }} className="absolute inset-x-0 -inset-y-[7%]">
        <Image
          src={project.image}
          alt=""
          layout="fill"
          objectFit="cover"
          objectPosition={project.imagePosition || "center"}
          sizes="(max-width: 768px) 100vw, 640px"
          className="transition-transform duration-700 group-hover:scale-[1.04]"
        />
      </motion.div>
    </div>
  );
};

/** Large card: tilts with the mouse, the whole card links to the project page */
export const FeaturedProject = ({ project }) => (
  <CardContainer containerClassName="h-full" className="h-full">
    <Link href={`/projects/${project.slug}`}>
      <a className="group flex h-full flex-col rounded-3xl border border-line bg-panel p-3 transition-colors duration-300 [transform-style:preserve-3d] hover:border-accent/50">
        <CardItem translateZ={30} className="relative h-56 w-full overflow-hidden rounded-2xl bg-ink sm:h-72">
          <ParallaxCover project={project} />
        </CardItem>
        <div className="flex flex-1 flex-col px-3 pb-3 pt-6">
          <div className="flex items-start justify-between gap-4">
            <h3 className="text-2xl text-white">{project.title}</h3>
            <FiArrowUpRight
              aria-hidden="true"
              className="mt-1 shrink-0 text-2xl text-zinc-500 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
            />
          </div>
          <p className="mt-1.5 text-zinc-400">{project.subtitle}</p>
          <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-6 text-sm">
            <span className="font-medium text-zinc-200">{project.role}</span>
            <span className="text-zinc-500">{project.period}</span>
            {project.storeUrl && <span className="text-accent">Live on Google Play</span>}
          </div>
        </div>
      </a>
    </Link>
  </CardContainer>
);

/** Small card for the older projects */
export const CompactProject = ({ project }) => (
  <Link href={`/projects/${project.slug}`}>
    <a className="group flex items-center gap-4 rounded-2xl border border-line bg-panel p-2.5 transition-colors hover:border-accent/50">
      <span className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-ink">
        <Image src={project.image} alt="" layout="fill" objectFit="cover" sizes="96px" />
      </span>
      <span className="min-w-0">
        <span className="block truncate font-medium text-white transition-colors group-hover:text-accent">
          {project.title}
        </span>
        <span className="block truncate text-sm text-zinc-400">{project.subtitle}</span>
      </span>
    </a>
  </Link>
);
