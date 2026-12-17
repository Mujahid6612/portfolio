import React from "react";
import { cn } from "../../lib/utils";

/** Marquee by Magic UI (21st.dev) */
export function Marquee({ className, reverse = false, pauseOnHover = false, children, repeat = 4, ...props }) {
  return (
    <div
      {...props}
      className={cn("group flex flex-row overflow-hidden [--duration:40s] [--gap:1rem] [gap:var(--gap)]", className)}
    >
      {Array.from({ length: repeat }, (_, i) => (
        <div
          key={i}
          aria-hidden={i > 0}
          className={cn(
            "flex shrink-0 flex-row justify-around [gap:var(--gap)] animate-marquee motion-reduce:animate-none",
            pauseOnHover && "group-hover:[animation-play-state:paused]",
            reverse && "[animation-direction:reverse]"
          )}
        >
          {children}
        </div>
      ))}
    </div>
  );
}
