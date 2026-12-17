import React from "react";
import { workExperience } from "../data/workExperience";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { Timeline } from "./ui/timeline";

const timeline = workExperience.map((job) => ({
  key: `${job.company}-${job.duration}`,
  heading: (
    <div>
      <h3 className="text-2xl leading-tight text-white">{job.company}</h3>
      <p className="mt-2 text-sm text-accent">{job.duration.replace(" - ", " – ")}</p>
    </div>
  ),
  content: (
    <Reveal>
      <p className="text-lg font-medium text-white">{job.role}</p>
      <p className="mt-1 text-sm text-zinc-400">{job.location}</p>
      <ul className="mt-5 max-w-[65ch] space-y-3 leading-relaxed text-zinc-300">
        {job.responsibilities.map((item) => (
          <li key={item} className="relative pl-5 before:absolute before:left-0 before:top-[0.7em] before:h-px before:w-2.5 before:bg-accent">
            {item}
          </li>
        ))}
      </ul>
    </Reveal>
  ),
}));

const Experience = () => (
  <section id="experience" className="relative isolate border-t border-line">
    <div className="mx-auto max-w-6xl scroll-mt-16 px-5 py-24 md:py-32">
      <SectionHeading title="Experience">
        In-house roles and client engagements since 2021, newest first.
      </SectionHeading>
      <Timeline data={timeline} />
    </div>
  </section>
);

export default Experience;
