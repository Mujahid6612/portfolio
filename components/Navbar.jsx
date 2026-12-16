import Link from "next/link";
import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AiOutlineClose, AiOutlineMenu } from "react-icons/ai";
import { contactLinks, externalProps } from "../data/contactLinks";
import { cn } from "../lib/utils";

const links = [
  { href: "/#projects", label: "Projects" },
  { href: "/#about", label: "About" },
  { href: "/#experience", label: "Experience" },
  { href: "/#contact", label: "Contact" },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header className="no-print fixed inset-x-0 top-0 z-[100] px-3 pt-3 sm:pt-4">
      <nav
        aria-label="Main"
        className={cn(
          "mx-auto flex h-14 max-w-6xl items-center justify-between rounded-full border pl-5 pr-2 transition-colors duration-300",
          scrolled ? "border-line bg-ink/80 backdrop-blur-md" : "border-transparent"
        )}
      >
        <Link href="/">
          <a className="font-display text-lg font-bold tracking-tight text-white">
            Mujahid<span className="text-accent"> Ali</span>
          </a>
        </Link>

        <ul className="hidden items-center md:flex">
          {links.map((item) => (
            <li key={item.href}>
              <Link href={item.href}>
                <a className="rounded-full px-4 py-2 text-sm text-zinc-300 transition-colors hover:text-white">
                  {item.label}
                </a>
              </Link>
            </li>
          ))}
          <li className="ml-2">
            <Link href="/resume">
              <a className="block rounded-full bg-white px-5 py-2.5 text-sm font-medium text-black transition-colors hover:bg-accent">
                Resume
              </a>
            </Link>
          </li>
        </ul>

        <button
          type="button"
          aria-label="Open menu"
          aria-expanded={open}
          onClick={() => setOpen(true)}
          className="rounded-full p-2.5 text-white md:hidden"
        >
          <AiOutlineMenu size={22} />
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 flex flex-col bg-ink px-6 pb-8 pt-7 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center justify-between">
              <span className="pl-2 font-display text-lg font-bold text-white">Menu</span>
              <button
                type="button"
                aria-label="Close menu"
                autoFocus
                onClick={() => setOpen(false)}
                className="rounded-full p-2.5 text-white"
              >
                <AiOutlineClose size={22} />
              </button>
            </div>
            <ul className="mt-10 space-y-1">
              {[...links, { href: "/resume", label: "Resume" }].map((item, i) => (
                <motion.li
                  key={item.href}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.04 * i }}
                >
                  <Link href={item.href}>
                    <a
                      onClick={() => setOpen(false)}
                      className="block rounded-xl px-2 py-2.5 font-display text-4xl font-bold tracking-tight text-white"
                    >
                      {item.label}
                    </a>
                  </Link>
                </motion.li>
              ))}
            </ul>
            <ul className="mt-auto flex gap-3">
              {contactLinks.map(({ label, href, Icon, external }) => (
                <li key={label}>
                  <a
                    href={href}
                    aria-label={label}
                    {...externalProps(external)}
                    className="flex h-12 w-12 items-center justify-center rounded-full border border-line bg-panel text-white"
                  >
                    <Icon size={20} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
