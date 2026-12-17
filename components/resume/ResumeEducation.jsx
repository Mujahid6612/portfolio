import React from "react";
import { resumeEducation, resumeLanguages } from "../../data/resumeProfile";
import Reveal from "../Reveal";
import TextReveal from "../ui/text-reveal";

const ResumeEducation = () => (
  <section id="education" className="border-t border-line">
    <div className="mx-auto grid max-w-6xl gap-x-16 gap-y-16 px-5 py-24 md:grid-cols-[1.3fr_1fr] md:py-28">
      <div>
        <TextReveal className="text-4xl leading-[1.05] text-white sm:text-5xl" text="Education" />
        {resumeEducation.map((e) => (
          <Reveal key={e.school} delay={0.1} className="mt-8">
            <p className="text-sm tabular-nums text-accent">{e.years}</p>
            <h3 className="mt-2 text-2xl leading-tight text-white">
              {e.degree}, {e.major}
            </h3>
            <p className="mt-2 text-zinc-300">{e.school}</p>
            <p className="mt-1 text-sm text-zinc-400">{e.location}</p>
          </Reveal>
        ))}
      </div>
      <div>
        <TextReveal className="text-4xl leading-[1.05] text-white sm:text-5xl" text="Languages" />
        <Reveal delay={0.1} className="mt-8">
          <p className="font-display text-2xl font-semibold leading-relaxed text-zinc-300">{resumeLanguages.join(", ")}</p>
        </Reveal>
      </div>
    </div>
  </section>
);

export default ResumeEducation;
