import React from "react";
import { allProjects } from "../data/projects";
import { NumberTicker } from "./ui/number-ticker";

const YEARS_EXPERIENCE = 5;

const stats = [
  { value: YEARS_EXPERIENCE, suffix: "+", label: "years building web and mobile apps" },
  { value: allProjects.length, suffix: "+", label: "projects delivered" },
  { value: allProjects.filter((p) => p.role === "Team Lead").length, suffix: "", label: "products led as team lead" },
];

const Stats = () => (
  <section aria-label="In numbers" className="border-y border-line">
    <dl className="mx-auto grid max-w-6xl divide-y divide-line px-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
      {stats.map((stat) => (
        <div key={stat.label} className="flex flex-row-reverse items-center justify-end gap-4 py-6 sm:px-8 sm:py-9 sm:first:pl-0">
          <dt className="max-w-[10rem] text-sm leading-snug text-zinc-400">{stat.label}</dt>
          <dd className="font-display text-5xl font-bold tracking-tight text-white">
            <NumberTicker value={stat.value} />
            <span className="text-accent">{stat.suffix}</span>
          </dd>
        </div>
      ))}
    </dl>
  </section>
);

export default Stats;
