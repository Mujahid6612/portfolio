import React, { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { laptopScreens } from "../../data/laptopScreens";
import { roundedRect, ScreenMaterial, slab, Studio, useDispose } from "../three/shared";

// Laptop proportions, in units of the screen height
const SCREEN = { w: 1.6, h: 1, r: 0.028 };
const LID = { w: 1.7, h: 1.11, r: 0.065, depth: 0.012, bevel: 0.009 };
const BASE = { w: 1.7, h: 1.16, r: 0.075, depth: 0.03, bevel: 0.013 };
const BASE_TOP = BASE.depth / 2 + BASE.bevel;
const LID_HALF = LID.depth / 2 + LID.bevel;
const CLOSED = Math.PI / 2;
const OPEN = -0.24;
const { damp, lerp, smoothstep } = THREE.MathUtils;

const METAL = { color: "#8d9792", metalness: 0.88, roughness: 0.36, envMapIntensity: 1.5 };

// Key widths per row, in key units (14 units wide)
const ROWS = [
  Array(14).fill(1),
  [...Array(13).fill(1), 1],
  [1.5, ...Array(11).fill(1), 1.5],
  [1.75, ...Array(10).fill(1), 2.25],
  [2.25, ...Array(9).fill(1), 2.75],
  [1, 1, 1, 1.25, 5, 1.25, 1, 1.25, 1.25],
];

function Keyboard() {
  const keys = useRef();
  const layout = useMemo(() => {
    const unit = 0.1;
    return ROWS.flatMap((row, r) => {
      let x = -7;
      return row.map((w) => {
        const key = { x: (x + w / 2) * unit, z: (r - 2.5) * 0.088, w: w * unit - 0.012 };
        x += w;
        return key;
      });
    });
  }, []);

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    layout.forEach((k, i) => {
      m.makeScale(k.w, 0.008, 0.075);
      m.setPosition(k.x, 0.003, k.z);
      keys.current.setMatrixAt(i, m);
    });
    keys.current.instanceMatrix.needsUpdate = true;
  }, [layout]);

  return (
    <instancedMesh ref={keys} args={[undefined, undefined, layout.length]}>
      <boxGeometry />
      <meshStandardMaterial color="#151a18" roughness={0.65} metalness={0.1} />
    </instancedMesh>
  );
}

function Laptop({ active, anchorRef, opening, drag, pointer, reduced, onReady }) {
  const group = useRef();
  const lid = useRef();
  const power = useRef(reduced ? 1 : 0);
  const spin = useRef({ x: 0, y: 0, open: reduced ? 1 : 0 });
  const textures = useLoader(THREE.TextureLoader, laptopScreens.map((s) => s.src));

  const parts = useMemo(
    () => ({
      lid: slab(LID.w, LID.h, LID.r, LID.depth, LID.bevel),
      base: slab(BASE.w, BASE.h, BASE.r, BASE.depth, BASE.bevel),
      bezel: new THREE.ShapeGeometry(roundedRect(LID.w - 0.022, LID.h - 0.022, LID.r - 0.01), 20),
      screen: new THREE.ShapeGeometry(roundedRect(SCREEN.w, SCREEN.h, SCREEN.r), 16),
      well: new THREE.ShapeGeometry(roundedRect(1.44, 0.56, 0.022), 8),
      pad: new THREE.ShapeGeometry(roundedRect(0.56, 0.33, 0.026), 8),
    }),
    []
  );
  useDispose(parts);

  useEffect(() => {
    onReady();
  }, [onReady]);

  useFrame(({ clock, gl, viewport }, frameDelta) => {
    const delta = Math.min(frameDelta, 0.05);
    const box = anchorRef.current?.getBoundingClientRect();
    if (!box) return;
    const canvas = gl.domElement.getBoundingClientRect();
    const unit = viewport.height / canvas.height;
    const s = spin.current;
    const t = reduced ? 0 : clock.elapsedTime;
    const follow = reduced ? 0 : 1;

    // The lid opens with the scroll position, then the screen lights up
    s.open = reduced ? 1 : damp(s.open, opening.get(), 7, delta);
    const open = smoothstep(s.open, 0, 1);
    lid.current.rotation.x = lerp(CLOSED, OPEN, open);
    power.current = smoothstep(s.open, 0.45, 0.95);

    if (!drag.current.active) drag.current.y = Math.round(drag.current.y / (Math.PI * 2)) * Math.PI * 2;
    const ease = drag.current.active ? 14 : 3;
    s.y = damp(s.y, drag.current.y + pointer.current.x * 0.2 * follow, ease, delta);
    s.x = damp(s.x, pointer.current.y * 0.07 * follow, ease, delta);

    const scale = Math.min((box.width * unit) / 1.95, (box.height * unit) / 1.42);
    group.current.scale.setScalar(scale);
    group.current.position.set(
      (box.left + box.width / 2 - canvas.left - canvas.width / 2) * unit,
      -(box.top + box.height / 2 - canvas.top - canvas.height / 2) * unit -
        scale * lerp(0.1, 0.5, open) +
        Math.sin(t * 0.8) * 0.02 * follow,
      0
    );
    group.current.rotation.set(lerp(0.75, 0.2, open) + s.x, lerp(0.85, -0.3, open) + s.y, 0);
  });

  return (
    <group ref={group}>
      {/* Base */}
      <mesh geometry={parts.base} rotation-x={-Math.PI / 2}>
        <meshStandardMaterial {...METAL} />
      </mesh>
      <group position={[0, BASE_TOP + 0.001, -0.19]}>
        <mesh geometry={parts.well} rotation-x={-Math.PI / 2}>
          <meshStandardMaterial color="#0a0d0c" roughness={0.8} />
        </mesh>
        <Keyboard />
      </group>
      <mesh geometry={parts.pad} rotation-x={-Math.PI / 2} position={[0, BASE_TOP + 0.001, 0.34]}>
        <meshStandardMaterial color="#7b8580" metalness={0.8} roughness={0.28} envMapIntensity={1.4} />
      </mesh>

      {/* Lid, turning around the hinge at the back */}
      <group ref={lid} position={[0, BASE_TOP + LID_HALF, -BASE.h / 2 + 0.02]}>
        <group position-y={LID.h / 2 + 0.008}>
          <mesh geometry={parts.lid}>
            <meshStandardMaterial {...METAL} />
          </mesh>
          <mesh geometry={parts.bezel} position-z={LID_HALF + 0.0008}>
            <meshStandardMaterial color="#020303" roughness={0.3} metalness={0.2} />
          </mesh>
          <mesh geometry={parts.screen} position-z={LID_HALF + 0.0025}>
            <ScreenMaterial
              textures={textures}
              active={active}
              width={SCREEN.w}
              height={SCREEN.h}
              reduced={reduced}
              power={power}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}

const LaptopScene = ({ running, ...laptop }) => (
  <Canvas
    frameloop={running ? "always" : "never"}
    dpr={[1, 1.75]}
    camera={{ fov: 28, position: [0, 0, 10], near: 1, far: 30 }}
    gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    style={{ pointerEvents: "none" }}
    aria-hidden="true"
  >
    <Studio />
    <directionalLight position={[3, 6, 5]} intensity={1.4} />
    <pointLight position={[-4, 1, -2.5]} color="#00df9a" intensity={60} />
    <pointLight position={[4, -1, -2]} color="#00df9a" intensity={35} />
    <Suspense fallback={null}>
      <Laptop {...laptop} />
    </Suspense>
  </Canvas>
);

export default LaptopScene;
