import React, { useState } from "react";
import { motion } from "framer-motion";
import { FiChevronDown } from "react-icons/fi";
import { olderProjects } from "../data/olderProjects";
import { recentProjects } from "../data/recentProjects";
import { cn } from "../lib/utils";
import { CompactProject, FeaturedProject } from "./ProjectItem";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

const Projects = () => {
  const [showOlder, setShowOlder] = useState(false);

  return (
    <section id="projects" className="mx-auto max-w-6xl scroll-mt-16 px-5 py-24 md:py-32">
      <SectionHeading title="Recent work">
        Apps, portals and websites I have led or built since 2025, plus two games I made on my own.
      </SectionHeading>

      <div className="grid gap-5 md:grid-cols-2">
        {recentProjects.map((project, i) => (
          <Reveal key={project.slug} direction={i % 2 ? "right" : "left"}>
            <FeaturedProject project={project} />
          </Reveal>
        ))}
      </div>

      <div className="mt-12 text-center">
        <button
          type="button"
          aria-expanded={showOlder}
          aria-controls="older-projects"
          onClick={() => setShowOlder((v) => !v)}
          className="inline-flex items-center gap-2 rounded-full border border-zinc-700 px-6 py-3 font-medium text-white transition-colors hover:border-accent hover:text-accent"
        >
          {showOlder ? "Hide older projects" : `Show ${olderProjects.length} older projects`}
          <FiChevronDown aria-hidden="true" className={cn("transition-transform duration-300", showOlder && "rotate-180")} />
        </button>
      </div>

      <div id="older-projects" hidden={!showOlder}>
        {showOlder && (
          <motion.ul
            className="grid gap-3 pt-10 sm:grid-cols-2 lg:grid-cols-3"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            {olderProjects.map((project) => (
              <li key={project.slug}>
                <CompactProject project={project} />
              </li>
            ))}
          </motion.ul>
        )}
      </div>
    </section>
  );
};

export default Projects;
