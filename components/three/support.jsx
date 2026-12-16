import React, { useCallback, useEffect, useRef, useState } from "react";

/** Helpers for showing a 3D scene safely. Must not import three.js, so the page text loads first. */

function canUseWebGL() {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(gl);
  } catch {
    return false;
  }
}

/** "pending" until the browser is checked, then "3d" or "flat" */
export function useSceneMode() {
  const [mode, setMode] = useState("pending");
  useEffect(() => {
    setMode(canUseWebGL() ? "3d" : "flat");
  }, []);
  const fallBack = useCallback(() => setMode("flat"), []);
  return [mode, fallBack];
}

/** Drag sideways to spin a device. Spread `handlers` on the box the device sits in. */
export function useSpinDrag(speed = 0.012) {
  const drag = useRef({ active: false, y: 0, startX: 0, startY: 0 });
  const end = () => {
    drag.current.active = false;
  };
  const handlers = {
    onPointerDown: (e) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = { ...drag.current, active: true, startX: e.clientX, startY: drag.current.y };
    },
    onPointerMove: (e) => {
      if (drag.current.active) drag.current.y = drag.current.startY + (e.clientX - drag.current.startX) * speed;
    },
    onPointerUp: end,
    onPointerCancel: end,
  };
  return [drag, handlers];
}

/** Mouse position over `ref`, from -1 to 1 on both axes */
export function usePointerTilt(ref) {
  const pointer = useRef({ x: 0, y: 0 });
  const onPointerMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const box = ref.current.getBoundingClientRect();
    pointer.current.x = ((e.clientX - box.left) / box.width) * 2 - 1;
    pointer.current.y = ((e.clientY - box.top) / box.height) * 2 - 1;
  };
  return [pointer, onPointerMove];
}

/** If the 3D scene fails, the page keeps working with the flat picture */
export class SceneBoundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
