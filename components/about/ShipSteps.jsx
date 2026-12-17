import React from "react";
import { FiCode, FiGitPullRequest, FiPenTool, FiSend } from "react-icons/fi";

const steps = [
  { Icon: FiPenTool, title: "Plan", text: "Figma designs into tasks" },
  { Icon: FiCode, title: "Build", text: "React Native, React, Node.js" },
  { Icon: FiGitPullRequest, title: "Review", text: "Pull requests, Playwright tests" },
  { Icon: FiSend, title: "Ship", text: "TestFlight, Google Play, Vercel" },
];

/** The path from design to release, with a light travelling along it */
const ShipSteps = () => (
  <ol className="relative mt-7 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-4">
    <div aria-hidden="true" className="absolute left-5 right-[20%] top-5 hidden h-px overflow-hidden bg-line sm:block">
      <span className="block h-full w-1/3 animate-travel bg-gradient-to-r from-transparent via-accent to-transparent motion-reduce:hidden" />
    </div>
    {steps.map(({ Icon, title, text }) => (
      <li key={title} className="relative">
        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-ink text-accent">
          <Icon aria-hidden="true" size={17} />
        </span>
        <p className="mt-4 font-medium text-white">{title}</p>
        <p className="mt-1 text-sm leading-snug text-zinc-400">{text}</p>
      </li>
    ))}
  </ol>
);

export default ShipSteps;
