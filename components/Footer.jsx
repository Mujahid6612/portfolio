import Link from "next/link";
import React from "react";

const Footer = ({ top = "/#home" }) => (
  <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm text-zinc-400">
    <p>Mujahid Ali, Lahore, Pakistan</p>
    <Link href={top}>
      <a className="transition-colors hover:text-accent">Back to top</a>
    </Link>
  </footer>
);

export default Footer;
