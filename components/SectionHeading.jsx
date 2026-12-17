import React from "react";
import Reveal from "./Reveal";
import TextReveal from "./ui/text-reveal";

const SectionHeading = ({ title, children }) => (
  <div className="mb-12 max-w-2xl md:mb-16">
    <TextReveal className="text-4xl leading-[1.05] text-white sm:text-6xl" text={title} />
    {children && (
      <Reveal delay={0.15}>
        <p className="mt-4 text-lg leading-relaxed text-zinc-400">{children}</p>
      </Reveal>
    )}
  </div>
);

export default SectionHeading;
