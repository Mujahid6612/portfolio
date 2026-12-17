import React from "react";
import { projectScreens } from "../data/projectScreens";
import Reveal from "./Reveal";
import TextReveal from "./ui/text-reveal";

/* eslint-disable @next/next/no-img-element -- already sized WebP files */

/** App and website screens for one project. Shows nothing when there are none. */
const ProjectScreens = ({ slug }) => {
  const { phone = [], web = [] } = projectScreens[slug] || {};
  if (!phone.length && !web.length) return null;

  return (
    <section className="mt-20">
      <TextReveal className="text-3xl text-white" text="Screens" />

      {phone.length > 0 && (
        <ul
          tabIndex={0}
          aria-label="App screens"
          className="-mx-5 mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 sm:justify-start lg:mx-0 lg:gap-7 lg:px-0"
        >
          {phone.map(([file, label], i) => (
            <li key={file} className="w-[13rem] shrink-0 snap-center sm:w-[15rem]">
              <Reveal delay={i * 0.1}>
                <figure>
                  <img
                    src={`/assets/phone/${file}.webp`}
                    alt=""
                    width={750}
                    height={1624}
                    loading="lazy"
                    className="h-auto w-full rounded-[2rem] border-[5px] border-zinc-700 bg-panel"
                  />
                  <figcaption className="mt-3 px-2 text-sm text-zinc-400">{label}</figcaption>
                </figure>
              </Reveal>
            </li>
          ))}
        </ul>
      )}

      {web.length > 0 && (
        <ul className="mt-10 grid gap-x-5 gap-y-8 md:grid-cols-2">
          {web.map(([file, label], i) => (
            <li key={file} className={web.length % 2 && i === 0 ? "md:col-span-2" : undefined}>
              <Reveal delay={(i % 2) * 0.1}>
                <figure>
                  <img
                    src={`/assets/laptop/${file}.webp`}
                    alt=""
                    width={1600}
                    height={1000}
                    loading="lazy"
                    className="h-auto w-full rounded-2xl border border-line bg-panel"
                  />
                  <figcaption className="mt-3 px-1 text-sm text-zinc-400">{label}</figcaption>
                </figure>
              </Reveal>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default ProjectScreens;
