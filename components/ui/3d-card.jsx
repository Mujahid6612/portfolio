import React, { createContext, useContext, useRef, useState } from "react";
import { cn } from "../../lib/utils";

/** 3D Card by Aceternity UI (21st.dev): tilts with the mouse, items lift off the card. */
const HoverContext = createContext(false);

export const CardContainer = ({ children, className, containerClassName }) => {
  const ref = useRef(null);
  const [hovered, setHovered] = useState(false);

  const handleMove = (e) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setHovered(true);
    // Measure the untransformed wrapper so the tilt does not feed back into itself
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width - 0.5) * 9;
    const y = ((e.clientY - top) / height - 0.5) * -9;
    ref.current.style.transform = `rotateY(${x}deg) rotateX(${y}deg)`;
  };

  const handleLeave = () => {
    setHovered(false);
    if (ref.current) ref.current.style.transform = "rotateY(0deg) rotateX(0deg)";
  };

  return (
    <HoverContext.Provider value={hovered}>
      <div
        className={containerClassName}
        style={{ perspective: "1200px" }}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
      >
        <div
          ref={ref}
          className={cn("relative transition-transform duration-200 ease-out [transform-style:preserve-3d]", className)}
        >
          {children}
        </div>
      </div>
    </HoverContext.Provider>
  );
};

export const CardItem = ({ as: Tag = "div", children, className, translateZ = 0, ...rest }) => {
  const hovered = useContext(HoverContext);
  return (
    <Tag
      className={cn("transition-transform duration-200 ease-out", className)}
      style={{ transform: hovered ? `translateZ(${translateZ}px)` : "translateZ(0px)" }}
      {...rest}
    >
      {children}
    </Tag>
  );
};
