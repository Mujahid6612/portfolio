import React, { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { resumePages } from "../../data/resumeProfile";

// A4 paper, in units of the page width
const PAGE = { w: 1, h: Math.SQRT2 };
const ROWS = 72;
const COLS = 10;
const { damp, lerp, clamp, smoothstep } = THREE.MathUtils;

/**
 * Bends the sheet. `open` is how much is unrolled: 0 is a tight roll at the
 * top, 1 is a flat page that moves a little, as if there were a light breeze.
 */
function shapePaper(geometry, open, time, phase) {
  const position = geometry.attributes.position;
  const flat = open * (PAGE.h + 0.02);
  let i = 0;
  for (let r = 0; r <= ROWS; r++) {
    const down = (r / ROWS) * PAGE.h;
    const past = Math.max(0, down - flat);
    const turn = past / 0.115;
    const radius = 0.115 - turn * 0.0055;
    const y = PAGE.h / 2 - Math.min(down, flat) - Math.sin(turn) * radius;
    const roll = past > 0 ? 0.115 - Math.cos(turn) * radius : 0;
    for (let c = 0; c <= COLS; c++) {
      const x = (c / COLS - 0.5) * PAGE.w;
      const breeze = Math.sin(x * 2.4 + down * 1.9 + time * 0.8 + phase) * 0.028 + x * x * 0.14;
      position.setXYZ(i++, x, y, roll + breeze);
    }
  }
  position.needsUpdate = true;
  geometry.computeVertexNormals();
}

/** A soft dark rectangle, used as the shadow the front page drops on the back one */
function useShadowTexture() {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 336;
    const ctx = canvas.getContext("2d");
    ctx.shadowColor = "#000";
    ctx.shadowBlur = 44;
    ctx.shadowOffsetX = 1000;
    ctx.fillRect(-1000 + 40, 40, 176, 256);
    return new THREE.CanvasTexture(canvas);
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

function Sheet({ texture, shadow, index, front, seen, leaving, reduced }) {
  const sheet = useRef();
  const shade = useRef();
  const state = useRef({ open: reduced ? 1 : 0, back: front ? 0 : 1, wait: 0.35 + index * 0.3 });
  const geometry = useMemo(() => new THREE.PlaneGeometry(PAGE.w, PAGE.h, COLS, ROWS), []);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(({ clock }, frameDelta) => {
    const delta = Math.min(frameDelta, 0.05);
    const s = state.current;
    if (seen.current) s.wait -= delta;
    // Unrolls on arrival and rolls up again as the hero scrolls away
    const rolledBy = reduced ? 0 : smoothstep(leaving.get(), 0.15, 0.85);
    if (s.wait < 0 || reduced) s.open = reduced ? 1 : damp(s.open, 1 - rolledBy * 0.92, 2.6, delta);
    s.back = reduced ? Number(!front) : damp(s.back, front ? 0 : 1, 5, delta);
    shapePaper(geometry, s.open, reduced ? 0 : clock.elapsedTime, index * 2);

    // The two pages pass each other sideways when they change places
    const aside = Math.sin(clamp(s.back, 0, 1) * Math.PI) * (front ? -0.28 : 0.86);
    sheet.current.position.set(lerp(-0.08, 0.2, s.back) + aside, lerp(-0.02, 0.05, s.back), lerp(0.16, -0.22, s.back));
    sheet.current.rotation.z = lerp(0.03, -0.13, s.back);
    shade.current.material.opacity = clamp(1 - s.back * 2, 0, 1) * 0.42;
    shade.current.scale.y = Math.max(0.1, s.open);
    shade.current.position.y = (PAGE.h / 2) * (1 - s.open) - 0.05;
  });

  return (
    <group ref={sheet}>
      <mesh ref={shade} position={[0.07, -0.05, -0.2]}>
        <planeGeometry args={[PAGE.w * 1.42, PAGE.h * 1.3]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} />
      </mesh>
      <mesh geometry={geometry} frustumCulled={false}>
        <meshStandardMaterial map={texture} roughness={0.95} />
      </mesh>
      <mesh geometry={geometry} frustumCulled={false}>
        <meshStandardMaterial color="#e9eeeb" roughness={0.95} side={THREE.BackSide} />
      </mesh>
    </group>
  );
}

function Papers({ active, anchorRef, drag, pointer, leaving, reduced, onReady }) {
  const group = useRef();
  const seen = useRef(false);
  const spin = useRef({ x: 0, y: reduced ? 0 : 0.9 });
  const shadow = useShadowTexture();
  const textures = useLoader(THREE.TextureLoader, resumePages);
  useMemo(
    () =>
      textures.forEach((t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 16;
      }),
    [textures]
  );

  useEffect(() => {
    onReady();
  }, [onReady]);

  useFrame(({ clock, gl, viewport }, frameDelta) => {
    const delta = Math.min(frameDelta, 0.05);
    // Sit over the empty box the page layout reserves for the paper
    const box = anchorRef.current?.getBoundingClientRect();
    if (!box) return;
    // On a phone the paper is below the text, so it waits to unroll until it is on screen
    if (box.top < window.innerHeight * 0.75) seen.current = true;
    const canvas = gl.domElement.getBoundingClientRect();
    const unit = viewport.height / canvas.height;
    if (!drag.current.active) drag.current.y = Math.round(drag.current.y / (Math.PI * 2)) * Math.PI * 2;
    const follow = reduced ? 0 : 1;
    const ease = drag.current.active ? 14 : 3;
    const s = spin.current;
    s.y = damp(s.y, drag.current.y + pointer.current.x * 0.3 * follow, ease, delta);
    s.x = damp(s.x, pointer.current.y * 0.16 * follow, ease, delta);
    const leave = reduced ? 0 : leaving.get();
    group.current.rotation.set(-0.06 + s.x, -0.3 + s.y + leave * 0.7, 0.02);
    const scale = Math.min(box.height / PAGE.h, box.width / 1.28) * 0.95 * unit;
    group.current.scale.setScalar(scale);
    group.current.position.set(
      (box.left + box.width / 2 - canvas.left - canvas.width / 2) * unit - 0.07 * scale,
      -(box.top + box.height / 2 - canvas.top - canvas.height / 2) * unit +
        Math.sin(clock.elapsedTime * 0.8 * follow) * 0.012 * scale,
      0
    );
  });

  return (
    <group ref={group}>
      {textures.map((texture, i) => (
        <Sheet
          key={texture.uuid}
          texture={texture}
          shadow={shadow}
          index={i}
          front={i === active}
          seen={seen}
          leaving={leaving}
          reduced={reduced}
        />
      ))}
    </group>
  );
}

const PaperScene = ({ running, ...papers }) => (
  <Canvas
    flat
    frameloop={running ? "always" : "never"}
    dpr={[1, 2]}
    camera={{ fov: 26, position: [0, 0, 8], near: 1, far: 20 }}
    gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    style={{ pointerEvents: "none" }}
    aria-hidden="true"
  >
    <ambientLight intensity={1.5} />
    <directionalLight position={[-3, 3.5, 6]} intensity={1.9} />
    <pointLight position={[2.6, -1.6, 0.6]} color="#00df9a" intensity={9} />
    <Suspense fallback={null}>
      <Papers {...papers} />
    </Suspense>
  </Canvas>
);

export default PaperScene;
