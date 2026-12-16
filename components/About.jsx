import React from "react";
import CityClocks from "./about/CityClocks";
import PhoneFan from "./about/PhoneFan";
import ScrollText from "./about/ScrollText";
import ShipSteps from "./about/ShipSteps";
import Reveal from "./Reveal";
import { MagicCard } from "./ui/magic-card";
import TextReveal from "./ui/text-reveal";

const About = () => (
  <section id="about" className="mx-auto max-w-6xl scroll-mt-16 px-5 pt-24 md:pt-32">
    <TextReveal
      className="text-4xl leading-[1.05] text-white sm:text-5xl"
      text="I lead the team and still write the code"
    />
    <ScrollText
      className="mt-8 max-w-5xl font-display text-[1.6rem] font-semibold leading-snug tracking-tight text-white sm:text-4xl sm:leading-[1.25]"
      text="In *5+ years* I have taken mobile and web products *from idea to production.* At TechHorizon I lead the engineering team and stay hands-on with React Native, React, Next.js and TypeScript. I care about components that scale, apps that feel fast and code the next person can maintain."
    />

    <div className="mt-14 grid gap-4 md:mt-20 lg:grid-cols-2">
      <Reveal className="lg:row-span-2">
        <MagicCard className="h-full" gradientSize={380}>
          <div className="px-6 pt-7 md:px-8 md:pt-8">
            <h3 className="text-2xl text-white">What I&apos;m leading now</h3>
            <p className="mt-2 max-w-md leading-relaxed text-zinc-400">
              Time Tracker for office attendance, Foodly for grocery prices, and BlinkRide for ride-hailing.
            </p>
            <PhoneFan />
          </div>
        </MagicCard>
      </Reveal>
      <Reveal delay={0.08}>
        <MagicCard className="h-full">
          <div className="p-6 md:p-8">
            <h3 className="text-2xl text-white">From design to release</h3>
            <ShipSteps />
          </div>
        </MagicCard>
      </Reveal>
      <Reveal delay={0.16}>
        <MagicCard className="h-full">
          <div className="p-6 md:p-8">
            <h3 className="text-2xl text-white">Used to working across time zones</h3>
            <CityClocks />
          </div>
        </MagicCard>
      </Reveal>
    </div>
  </section>
);

export default About;
