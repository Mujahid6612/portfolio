import React from "react";
import { cn } from "../../lib/utils";

/** Shimmer Button by Magic UI (21st.dev), rendered as a link. */
export const ShimmerLink = React.forwardRef(({ className, children, ...props }, ref) => (
  <a
    ref={ref}
    style={{ "--spread": "90deg", "--speed": "3s", "--cut": "1.5px" }}
    className={cn(
      "group relative z-0 inline-flex items-center justify-center overflow-hidden whitespace-nowrap rounded-full bg-accent/30 px-7 py-3.5 font-medium text-black transition-transform duration-300 active:translate-y-px",
      className
    )}
    {...props}
  >
    <span aria-hidden="true" className="absolute inset-0 -z-30 overflow-visible blur-[2px] [container-type:size] motion-reduce:hidden">
      <span className="absolute inset-0 block aspect-square h-[100cqh] animate-shimmer-slide">
        <span className="absolute -inset-full block w-auto rotate-0 animate-spin-around [background:conic-gradient(from_calc(270deg-(var(--spread)*0.5)),transparent_0,#ffffff_var(--spread),transparent_var(--spread))]" />
      </span>
    </span>
    <span aria-hidden="true" className="absolute -z-20 rounded-full bg-accent transition-colors duration-300 [inset:var(--cut)] group-hover:bg-[#2bf0b3]" />
    {children}
  </a>
));
ShimmerLink.displayName = "ShimmerLink";
