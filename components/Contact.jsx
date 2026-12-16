import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useReducedMotion } from "../lib/useReducedMotion";
import { contactLinks, externalProps } from "../data/contactLinks";
import { BorderBeam } from "./ui/border-beam";
import TextReveal from "./ui/text-reveal";

const [email, ...others] = contactLinks;

const Contact = () => {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 35%"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.86, 1]);
  const rotateX = useTransform(scrollYProgress, [0, 1], [14, 0]);

  return (
    <section ref={ref} id="contact" className="mx-auto max-w-6xl scroll-mt-16 px-5 pb-10 pt-4">
      <motion.div style={reduced ? undefined : { scale, rotateX, transformPerspective: 1400 }} className="origin-top">
        <div className="relative overflow-hidden rounded-[2rem] border border-line bg-panel bg-[radial-gradient(70%_110%_at_85%_0%,rgba(0,223,154,0.16),transparent)] px-6 py-14 sm:px-12 sm:py-20">
          <BorderBeam size={220} duration={10} />
          <TextReveal
            className="max-w-2xl text-4xl leading-[1.02] text-white sm:text-6xl"
            text="Have a role or a project in mind?"
          />
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-zinc-300">
            I am available for freelance or full-time positions. Email is the quickest way to reach me.
          </p>
          <a
            href={email.href}
            className="mt-9 inline-flex max-w-full items-center gap-3 rounded-full bg-accent px-6 py-3.5 font-medium text-black transition-colors hover:bg-[#2bf0b3]"
          >
            <email.Icon size={20} aria-hidden="true" className="shrink-0" />
            <span className="truncate">{email.value}</span>
          </a>
          <ul className="mt-12 grid gap-x-8 gap-y-5 border-t border-line pt-8 sm:grid-cols-2 lg:grid-cols-4">
            {others.map(({ label, value, href, Icon, external }) => (
              <li key={label}>
                <a href={href} {...externalProps(external)} className="group flex items-center gap-3">
                  <Icon size={20} aria-hidden="true" className="shrink-0 text-accent" />
                  <span>
                    <span className="block text-sm text-zinc-400">{label}</span>
                    <span className="block text-white transition-colors group-hover:text-accent">{value}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </motion.div>
    </section>
  );
};

export default Contact;
