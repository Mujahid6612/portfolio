import React, { useEffect, useRef } from "react";

const vertex = `#version 300 es
in vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

// A quiet field of small dots, like stars, in three layers at different depths.
// They drift slowly, twinkle, move a little with the scroll and brighten near the mouse.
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
  return fract(sin(p) * 43758.5453);
}

// One layer: at most one dot per cell, placed and sized at random
vec4 layer(vec2 px, float cell, float keep, float size, float drift, float depth, float seed) {
  vec2 p = px - vec2(uTime * drift, uScroll * depth - uTime * drift * 0.6);
  vec2 id = floor(p / cell);
  vec2 h = hash(id + seed);
  if (h.x > keep) return vec4(0.0);
  vec2 at = (id + 0.15 + 0.7 * hash(id + seed + 9.1)) * cell;
  float r = size * (0.55 + 0.75 * h.y);
  float dot_ = 1.0 - smoothstep(r * 0.35, r, length(p - at));
  float twinkle = 0.55 + 0.45 * sin(uTime * (0.6 + 1.6 * h.y) + h.x * 50.0);
  vec3 tint = h.y > 0.78 ? vec3(0.0, 0.875, 0.604) : vec3(0.78, 0.92, 0.86);
  return vec4(tint, dot_ * twinkle);
}

void main() {
  vec2 px = gl_FragCoord.xy;
  float mouse = exp(-length(px - uMouse) / 160.0);

  vec4 far = layer(px, 26.0, 0.45, 1.1, 1.2, 0.04, 1.0);
  vec4 mid = layer(px, 52.0, 0.55, 1.5, 2.4, 0.1, 17.0);
  vec4 near = layer(px, 96.0, 0.5, 2.0, 4.0, 0.2, 43.0);

  vec3 rgb = far.rgb * far.a * 0.35 + mid.rgb * mid.a * 0.55 + near.rgb * near.a * 0.8;
  float alpha = far.a * 0.35 + mid.a * 0.55 + near.a * 0.8;
  float lift = (0.75 + mouse * 1.6) * uStrength;
  color = vec4(rgb * lift, min(alpha * lift, 1.0));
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
    // The hero has its own 3D wave, so the dots fade in below it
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
