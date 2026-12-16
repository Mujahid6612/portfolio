import React, { useState } from "react";
import { skillGroups } from "../../data/skills";
import { cn } from "../../lib/utils";
import Reveal from "../Reveal";
import SectionHeading from "../SectionHeading";
import SkillGlobe from "./SkillGlobe";

const ResumeSkills = () => {
  const [group, setGroup] = useState(null);
  return (
    <section id="skills" className="border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-x-14 px-5 py-24 md:py-32 lg:grid-cols-2">
        <div className="-mb-8 lg:-mb-6">
          <SectionHeading title="Skills">Pick a group to find it on the globe.</SectionHeading>
        </div>
        <Reveal className="mb-8 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mb-0 lg:self-center">
          <SkillGlobe group={group} />
        </Reveal>
        <div>
          <ul onMouseLeave={() => setGroup(null)}>
            {skillGroups.map((g, i) => (
              <li key={g.title} onMouseEnter={() => setGroup(i)} className="border-t border-line last:border-b">
                <Reveal delay={i * 0.05} className="py-4 sm:grid sm:grid-cols-[8rem_1fr] sm:gap-4">
                  <h3>
                    <button
                      type="button"
                      aria-pressed={group === i}
                      onClick={() => setGroup(i)}
                      onFocus={() => setGroup(i)}
                      className={cn(
                        "text-left font-display text-lg font-semibold tracking-tight transition-colors",
                        group === i ? "text-accent" : "text-white"
                      )}
                    >
                      {g.title}
                    </button>
                  </h3>
                  <p className="mt-1 leading-relaxed text-zinc-300 sm:mt-0.5">{g.items.join(", ")}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default ResumeSkills;
