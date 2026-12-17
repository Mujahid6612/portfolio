import React, { useEffect, useRef } from "react";

const vertex = `#version 300 es
in vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

// Slow contour lines, like a map of moving hills, with a soft green glow near the mouse
const fragment = `#version 300 es
precision highp float;
uniform vec2 uSize;
uniform vec2 uMouse;
uniform float uTime;
uniform float uScroll;
uniform float uStrength;
out vec4 color;

vec2 hash(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(
    mix(dot(hash(i), f), dot(hash(i + vec2(1, 0)), f - vec2(1, 0)), u.x),
    mix(dot(hash(i + vec2(0, 1)), f - vec2(0, 1)), dot(hash(i + vec2(1, 1)), f - vec2(1, 1)), u.x),
    u.y);
}
void main() {
  vec2 px = gl_FragCoord.xy;
  vec2 uv = px / 620.0 + vec2(0.0, -uScroll * 0.00035);
  float t = uTime * 0.035;
  float h = noise(uv + vec2(t, t * 0.6)) + 0.5 * noise(uv * 2.0 - vec2(t * 0.8, -t));
  float mouse = exp(-length(px - uMouse) / (uSize.y * 0.28));
  h += mouse * 0.16;

  float level = h * 9.0;
  float w = fwidth(level);
  float line = 1.0 - smoothstep(0.0, 1.4, abs(fract(level - 0.5) - 0.5) / max(w, 1e-4));
  float glow = smoothstep(-0.1, 0.75, noise(uv * 0.55 + vec2(-t * 1.4, t)));

  vec3 green = vec3(0.0, 0.875, 0.604);
  float alpha = line * (0.07 + glow * 0.13 + mouse * 0.22) + glow * 0.09;
  alpha *= uStrength;
  color = vec4(green * alpha, alpha);
}`;

function start(canvas, still) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, powerPreference: "low-power" });
  if (!gl) return () => {};

  const program = gl.createProgram();
  [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ].forEach(([type, source]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  });
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return () => {};
  gl.useProgram(program);

  // One triangle that covers the whole screen
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const u = Object.fromEntries(
    ["uSize", "uMouse", "uTime", "uScroll", "uStrength"].map((name) => [name, gl.getUniformLocation(program, name)])
  );
  const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
  let frame = 0;
  let last = -Infinity;

  const draw = (now) => {
    mouse.x += (mouse.tx - mouse.x) * 0.08;
    mouse.y += (mouse.ty - mouse.y) * 0.08;
    const hero = document.getElementById("home")?.offsetHeight || 0;
    // The hero has its own 3D wave, so the lines fade in below it
    const strength = hero ? Math.min(1, Math.max(0, window.scrollY / (hero * 0.7))) : 0.8;
    gl.uniform2f(u.uSize, canvas.width, canvas.height);
    gl.uniform2f(u.uMouse, mouse.x, canvas.height - mouse.y);
    gl.uniform1f(u.uTime, still ? 20 : now / 1000);
    gl.uniform1f(u.uScroll, still ? 0 : window.scrollY);
    gl.uniform1f(u.uStrength, strength);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const loop = (now) => {
    frame = requestAnimationFrame(loop);
    if (now - last < 30) return; // about 30 frames a second is plenty for slow movement
    last = now;
    draw(now);
  };

  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    gl.viewport(0, 0, canvas.width, canvas.height);
    draw(performance.now());
  };
  const onMove = (e) => {
    if (e.pointerType !== "mouse") return;
    if (mouse.tx < -999) Object.assign(mouse, { x: e.clientX, y: e.clientY });
    mouse.tx = e.clientX;
    mouse.ty = e.clientY;
  };
  const onScrollStill = () => draw(0);

  resize();
  window.addEventListener("resize", resize);
  if (still) {
    window.addEventListener("scroll", onScrollStill, { passive: true });
  } else {
    window.addEventListener("pointermove", onMove, { passive: true });
    frame = requestAnimationFrame(loop);
  }

  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("resize", resize);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("scroll", onScrollStill);
  };
}

/** Moving background behind the whole page. Stands still when the visitor prefers reduced motion. */
const MotionBackground = () => {
  const canvas = useRef(null);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stop = start(canvas.current, query.matches);
    const restart = () => {
      stop();
      stop = start(canvas.current, query.matches);
    };
    query.addEventListener("change", restart);
    return () => {
      query.removeEventListener("change", restart);
      stop();
    };
  }, []);
  return (
    <canvas ref={canvas} aria-hidden="true" className="no-print pointer-events-none fixed inset-0 -z-20 h-full w-full" />
  );
};

export default MotionBackground;
