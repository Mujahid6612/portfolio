import Link from "next/link";
import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useReducedMotion } from "../../lib/useReducedMotion";

const apps = [
  { slug: "time-tracker", name: "Time Tracker", src: "/assets/phone/time-tracker.webp", x: -78, y: 22, rotate: -13 },
  { slug: "foodly", name: "Foodly", src: "/assets/phone/foodly.webp", x: 0, y: 0, rotate: 0 },
  { slug: "blinkride", name: "BlinkRide", src: "/assets/phone/blinkride-live.webp", x: 78, y: 22, rotate: 13 },
];

const Phone = ({ app, progress, reduced }) => {
  const x = useTransform(progress, [0, 1], ["0%", `${app.x}%`]);
  const y = useTransform(progress, [0, 1], ["18%", `${app.y}%`]);
  const rotate = useTransform(progress, [0, 1], [0, app.rotate]);
  const still = { x: `${app.x}%`, y: `${app.y}%`, rotate: app.rotate };
  return (
    <motion.div
      style={reduced ? still : { x, y, rotate }}
      className={`absolute inset-x-0 top-0 mx-auto w-[42%] max-w-[12.5rem] ${app.x === 0 ? "z-10" : ""}`}
    >
      <Link href={`/projects/${app.slug}`}>
        <a
          aria-label={`${app.name} project`}
          className="block overflow-hidden rounded-[1.6rem] border-4 border-zinc-700 bg-ink shadow-2xl shadow-black transition-transform duration-300 hover:-translate-y-2"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={app.src} alt="" width={750} height={1624} loading="lazy" className="h-auto w-full" />
        </a>
      </Link>
    </motion.div>
  );
};

/** The three products in progress; the phones fan out while the card scrolls in */
const PhoneFan = () => {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 95%", "center 55%"] });
  return (
    <div ref={ref} className="relative mt-10 h-[21rem] sm:h-[27rem]">
      {apps.map((app) => (
        <Phone key={app.slug} app={app} progress={scrollYProgress} reduced={reduced} />
      ))}
    </div>
  );
};

export default PhoneFan;
