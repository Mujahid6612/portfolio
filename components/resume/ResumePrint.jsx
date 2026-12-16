import React from "react";
import { recentProjects } from "../../data/recentProjects";
import { resumeEducation, resumeLanguages, resumeProfile } from "../../data/resumeProfile";
import { skillGroups } from "../../data/skills";
import { workExperience } from "../../data/workExperience";

const Heading = ({ children }) => (
  <h2 className="mb-1.5 mt-4 border-b border-gray-300 pb-1 font-sans text-sm uppercase text-emerald-800">{children}</h2>
);

/** Plain version that only shows when someone prints the page from the browser */
const ResumePrint = () => (
  <article className="hidden bg-white font-sans text-[9.5pt] leading-[1.32] text-gray-900 print:block">
    <h1 className="font-sans text-3xl">{resumeProfile.name}</h1>
    <p className="font-semibold text-emerald-800">{resumeProfile.title}</p>
    <p className="mt-1 text-gray-600">
      {[resumeProfile.location, resumeProfile.phoneDisplay, resumeProfile.email].join(" · ")}
    </p>
    <p className="text-gray-600">
      {resumeProfile.links
        .filter((l) => l.href.startsWith("http"))
        .map((l) => l.href.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, ""))
        .join(" · ")}
    </p>
    <p className="mt-3">{resumeProfile.summary}</p>

    <Heading>Skills</Heading>
    {skillGroups.map((g) => (
      <p key={g.title}>
        <b>{g.title}:</b> {g.items.join(", ")}
      </p>
    ))}

    <Heading>Experience</Heading>
    {workExperience.map((job) => (
      <div key={`${job.company}-${job.duration}`} className="mb-3 break-inside-avoid">
        <p className="flex justify-between gap-4">
          <b>{job.company}</b>
          <span className="whitespace-nowrap text-gray-600">{job.duration.replace(" - ", " – ")}</span>
        </p>
        <p className="text-gray-600">
          {job.role} · {job.location}
        </p>
        <ul className="mt-1 list-disc space-y-0.5 pl-4">
          {job.responsibilities.map((text) => (
            <li key={text}>{text}</li>
          ))}
        </ul>
      </div>
    ))}

    <Heading>Recent projects</Heading>
    {recentProjects.map((p) => (
      <p key={p.slug} className="mb-1.5 break-inside-avoid">
        <b>{p.title}:</b> {p.description}
      </p>
    ))}

    <Heading>Education and languages</Heading>
    {resumeEducation.map((e) => (
      <p key={e.school}>
        <b>
          {e.degree}, {e.major}
        </b>
        , {e.school}, {e.location}, {e.years}
      </p>
    ))}
    <p>{resumeLanguages.join(", ")}</p>
  </article>
);

export default ResumePrint;
