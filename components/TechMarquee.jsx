import React from "react";
import { FaAws, FaDocker, FaNodeJs, FaReact } from "react-icons/fa";
import {
  SiAntdesign,
  SiApachekafka,
  SiExpo,
  SiFastapi,
  SiFirebase,
  SiMongodb,
  SiMysql,
  SiNextdotjs,
  SiPrisma,
  SiRedis,
  SiRedux,
  SiSocketdotio,
  SiTailwindcss,
  SiTypescript,
} from "react-icons/si";
import { Marquee } from "./ui/marquee";

const tech = [
  [FaReact, "React Native"],
  [SiExpo, "Expo"],
  [SiNextdotjs, "Next.js"],
  [SiTypescript, "TypeScript"],
  [SiRedux, "Redux Toolkit"],
  [SiTailwindcss, "Tailwind CSS"],
  [SiAntdesign, "Ant Design"],
  [FaNodeJs, "Node.js"],
  [SiFastapi, "FastAPI"],
  [SiPrisma, "Prisma"],
  [SiSocketdotio, "Socket.io"],
  [SiRedis, "Redis"],
  [SiApachekafka, "Kafka"],
  [SiMysql, "MySQL"],
  [SiMongodb, "MongoDB"],
  [SiFirebase, "Firebase"],
  [FaDocker, "Docker"],
  [FaAws, "AWS"],
];

const TechMarquee = () => (
  <Marquee
    pauseOnHover
    repeat={2}
    className="[--duration:55s] [--gap:3rem] [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]"
  >
    {tech.map(([Icon, name]) => (
      <span key={name} className="flex items-center gap-3 text-zinc-400">
        <Icon aria-hidden="true" className="text-2xl text-zinc-300" />
        <span className="whitespace-nowrap">{name}</span>
      </span>
    ))}
  </Marquee>
);

export default TechMarquee;
