import Image from "next/image";
import Link from "next/link";
import React from "react";
import { FaGooglePlay } from "react-icons/fa";
import { FiArrowLeft, FiArrowRight, FiArrowUpRight } from "react-icons/fi";
import { externalProps } from "../data/contactLinks";
import ProjectScreens from "./ProjectScreens";
import Reveal from "./Reveal";
import { BorderBeam } from "./ui/border-beam";

const Fact = ({ label, children }) =>
  children ? (
    <div>
      <dt className="text-sm text-zinc-400">{label}</dt>
      <dd className="mt-1 text-white">{children}</dd>
    </div>
  ) : null;

/** Page layout shared by every project in data/projects.js */
const ProjectDetail = ({ project, next }) => {
  const { title, subtitle, image, company, role, period, status, description, highlights, technologies } = project;
  const hasFacts = company || role || period || status;

  return (
    <main className="relative isolate overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-[44rem] bg-[radial-gradient(60%_60%_at_50%_0%,rgba(0,223,154,0.14),transparent)]"
      />
      <article className="mx-auto max-w-6xl px-5 pb-20 pt-28 md:pt-36">
        <Link href="/#projects">
          <a className="inline-flex items-center gap-2 text-sm text-zinc-400 transition-colors hover:text-accent">
            <FiArrowLeft aria-hidden="true" /> All projects
          </a>
        </Link>
        <h1 className="mt-6 text-5xl leading-[0.98] text-white sm:text-7xl">{title}</h1>
        <p className="mt-4 max-w-2xl text-xl text-zinc-300">{subtitle}</p>

        <div className="relative mt-10 overflow-hidden rounded-3xl border border-line bg-panel p-2 sm:p-3">
          <BorderBeam size={200} duration={12} />
          <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-ink">
            <Image
              src={image}
              alt={`${title} screenshots`}
              layout="fill"
              objectFit="cover"
              sizes="(max-width: 1152px) 100vw, 1152px"
              priority
            />
          </div>
        </div>

        {hasFacts && (
          <dl className="mt-10 grid gap-6 border-b border-line pb-10 sm:grid-cols-2 lg:grid-cols-4">
            <Fact label="Company">{company}</Fact>
            <Fact label="Role">{role}</Fact>
            <Fact label="Dates">{period}</Fact>
            <Fact label="Status">{status || (project.storeUrl && "Live on Google Play")}</Fact>
          </dl>
        )}

        <div className="mt-12 grid gap-12 lg:grid-cols-[1.7fr_1fr]">
          <Reveal>
            <h2 className="text-3xl text-white">Overview</h2>
            <p className="mt-4 max-w-[65ch] text-lg leading-relaxed text-zinc-300">{description}</p>

            {highlights && (
              <>
                <h2 className="mt-12 text-3xl text-white">What I did</h2>
                <ul className="mt-5 max-w-[65ch] space-y-4 text-lg leading-relaxed text-zinc-300">
                  {highlights.map((item) => (
                    <li key={item} className="relative pl-6 before:absolute before:left-0 before:top-[0.8em] before:h-px before:w-3 before:bg-accent">
                      {item}
                    </li>
                  ))}
                </ul>
              </>
            )}

            <div className="flex flex-wrap gap-3">
              {project.storeUrl && (
                <a
                  href={project.storeUrl}
                  {...externalProps(true)}
                  className="mt-10 inline-flex items-center gap-2.5 rounded-full bg-accent px-7 py-3.5 font-medium text-black transition-colors hover:bg-[#2bf0b3]"
                >
                  <FaGooglePlay aria-hidden="true" /> {project.storeLabel || "View in store"}
                </a>
              )}
              {project.websiteUrl && (
                <a
                  href={project.websiteUrl}
                  {...externalProps(true)}
                  className="mt-10 inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3.5 font-medium text-black transition-colors hover:bg-[#2bf0b3]"
                >
                  Visit website <FiArrowUpRight aria-hidden="true" />
                </a>
              )}
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <h2 className="text-3xl text-white">Technologies</h2>
            <ul className="mt-5 flex flex-wrap gap-2">
              {technologies.map((tech) => (
                <li key={tech} className="rounded-full border border-line bg-panel px-3.5 py-1.5 text-sm text-zinc-300">
                  {tech}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <ProjectScreens slug={project.slug} />

        <Link href={`/projects/${next.slug}`}>
          <a className="group mt-20 flex items-center justify-between gap-6 border-t border-line pt-10">
            <span>
              <span className="block text-sm text-zinc-400">Next project</span>
              <span className="mt-1 block font-display text-3xl font-bold tracking-tight text-white transition-colors group-hover:text-accent sm:text-4xl">
                {next.title}
              </span>
            </span>
            <FiArrowRight aria-hidden="true" className="shrink-0 text-3xl text-accent transition-transform duration-300 group-hover:translate-x-1" />
          </a>
        </Link>
      </article>
    </main>
  );
};

export default ProjectDetail;
