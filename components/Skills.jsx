import React from "react";
import { motion } from "framer-motion";
import { skillGroups } from "../data/skills";
import Reveal from "./Reveal";
import TechMarquee from "./TechMarquee";
import { MagicCard } from "./ui/magic-card";

// Sizes follow how many items each group has
const spans = ["lg:col-span-3", "lg:col-span-3", "lg:col-span-4", "lg:col-span-2", "lg:col-span-3", "lg:col-span-3"];

const Skills = () => (
  <section id="skills" aria-label="Skills" className="scroll-mt-16 pb-24 pt-16 md:pb-32">
    <div className="mx-auto grid max-w-6xl gap-4 px-5 sm:grid-cols-2 lg:grid-cols-6">
      {skillGroups.map((group, i) => (
        <Reveal key={group.title} delay={(i % 2) * 0.08} className={spans[i]}>
          <MagicCard className="h-full">
            <div className="p-6 md:p-7">
              <h3 className="text-xl text-white">{group.title}</h3>
              <motion.ul
                className="mt-5 flex flex-wrap gap-2"
                initial="hidden"
                whileInView="shown"
                viewport={{ once: true, margin: "0px 0px -80px" }}
                transition={{ staggerChildren: 0.04, delayChildren: 0.2 }}
              >
                {group.items.map((item) => (
                  <motion.li
                    key={item}
                    variants={{ hidden: { opacity: 0, scale: 0.8, y: 10 }, shown: { opacity: 1, scale: 1, y: 0 } }}
                    className="rounded-full border border-line bg-ink/60 px-3 py-1.5 text-sm text-zinc-300"
                  >
                    {item}
                  </motion.li>
                ))}
              </motion.ul>
            </div>
          </MagicCard>
        </Reveal>
      ))}
    </div>
    <div className="mt-16">
      <TechMarquee />
    </div>
  </section>
);

export default Skills;
