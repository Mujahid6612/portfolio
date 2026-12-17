import Image from "next/image";
import Link from "next/link";
import React from "react";
import { FiArrowUpRight } from "react-icons/fi";
import { recentProjects } from "../../data/recentProjects";
import Reveal from "../Reveal";
import SectionHeading from "../SectionHeading";

const ResumeProjects = () => (
  <section id="projects" className="border-t border-line">
    <div className="mx-auto max-w-6xl px-5 py-24 md:py-32">
      <SectionHeading title="Recent projects">Apps, portals and games from 2025 and 2026.</SectionHeading>
      <ul className="grid gap-x-12 md:grid-cols-2">
        {recentProjects.map((p, i) => (
          <li key={p.slug} className="border-t border-line">
            <Reveal direction={i % 2 ? "right" : "left"} className="h-full">
              <Link href={`/projects/${p.slug}`}>
                <a className="group flex h-full items-center gap-5 py-5">
                  <span className="relative block aspect-video w-28 shrink-0 overflow-hidden rounded-lg bg-panel transition-transform duration-500 ease-out [transform:perspective(600px)_rotateY(18deg)] group-hover:[transform:perspective(600px)_rotateY(0deg)_scale(1.06)] motion-reduce:transition-none sm:w-36">
                    <Image src={p.image} alt="" layout="fill" objectFit="cover" sizes="160px" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-xl font-semibold leading-tight text-white transition-colors group-hover:text-accent">
                      {p.title}
                    </span>
                    <span className="mt-1 block text-sm leading-snug text-zinc-400">{p.subtitle}</span>
                  </span>
                  <FiArrowUpRight
                    aria-hidden="true"
                    size={20}
                    className="shrink-0 text-zinc-500 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
                  />
                </a>
              </Link>
            </Reveal>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default ResumeProjects;
