import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { workExperience } from "../../data/workExperience";
import { slab, Studio, useDispose } from "../three/shared";

// One block per job, newest on top, like books with the company on the spine
const BLOCK = { w: 3.3, h: 0.46, d: 1.7 };
const STEP = 0.54;
const COUNT = workExperience.length;
const LABEL = { w: 1320, h: 150 };
const { damp } = THREE.MathUtils;
const GREEN = new THREE.Color("#00df9a");
const DARK = new THREE.Color("#26332d");
const WHITE = new THREE.Color("#ffffff");
const INK = new THREE.Color("#04110c");

const shortName = (company) => company.replace(/\s*\(.*\)/, "");
const years = (duration) => {
  const [from, to] = duration.split(" - ").map((part) => part.split(" ").pop());
  return from === to ? from : `${from} – ${to === "Present" ? "now" : to}`;
};

function drawLabel(job) {
  const canvas = document.createElement("canvas");
  canvas.width = LABEL.w;
  canvas.height = LABEL.h;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "middle";
  ctx.font = '700 80px "Bricolage Grotesque", sans-serif';
  ctx.fillText(shortName(job.company), 56, LABEL.h / 2 + 4);
  ctx.font = '500 52px Geist, sans-serif';
  ctx.textAlign = "right";
  ctx.globalAlpha = 0.75;
  ctx.fillText(years(job.duration), LABEL.w - 56, LABEL.h / 2 + 6);
  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 16;
  return texture;
}

/** The names, drawn once the web fonts are ready */
function useLabels() {
  const [labels, setLabels] = useState(null);
  useEffect(() => {
    let live = true;
    let made = [];
    Promise.allSettled([
      document.fonts.load('700 80px "Bricolage Grotesque"'),
      document.fonts.load("500 52px Geist"),
    ]).then(() => {
      if (!live) return;
      made = workExperience.map(drawLabel);
      setLabels(made);
    });
    return () => {
      live = false;
      made.forEach((t) => t.dispose());
    };
  }, []);
  return labels;
}

function Block({ index, active, label, geometry, reduced, onSelect }) {
  const group = useRef();
  const body = useRef();
  const text = useRef();
  const state = useRef({ drop: reduced ? 0 : 1, on: 0, hover: 0, wait: (COUNT - 1 - index) * 0.11 });
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (!hovered) return undefined;
    document.body.style.cursor = "pointer";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hovered]);

  useFrame((_, frameDelta) => {
    const delta = Math.min(frameDelta, 0.05);
    const s = state.current;
    const speed = reduced ? 1000 : 7;
    s.wait -= delta;
    if (s.wait < 0) s.drop = damp(s.drop, 0, 5, delta);
    s.on = damp(s.on, index === active ? 1 : 0, speed, delta);
    s.hover = damp(s.hover, hovered ? 1 : 0, speed, delta);
    // Blocks above and below make a little room for the open one
    s.room = damp(s.room ?? 0, Math.sign(active - index) * 0.1, speed, delta);
    group.current.position.set(
      s.on * 0.12,
      ((COUNT - 1) / 2 - index) * STEP + s.room + s.drop * 4,
      s.on * 0.62 + s.hover * (1 - s.on) * 0.16
    );
    group.current.rotation.y = s.on * 0.06 + s.drop * 1.2;
    group.current.visible = s.drop < 0.98;
    body.current.color.lerpColors(DARK, GREEN, s.on);
    body.current.metalness = 0.35 - s.on * 0.25;
    text.current.color.lerpColors(WHITE, INK, s.on);
  });

  return (
    <group ref={group}>
      <mesh
        geometry={geometry}
        rotation-x={-Math.PI / 2}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta < 8) onSelect(index);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        <meshStandardMaterial ref={body} roughness={0.42} envMapIntensity={0.9} />
      </mesh>
      <mesh position-z={BLOCK.d / 2 + 0.002}>
        <planeGeometry args={[BLOCK.w, (BLOCK.w * LABEL.h) / LABEL.w]} />
        <meshBasicMaterial ref={text} map={label} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Stack({ active, progress, pointer, reduced, onSelect }) {
  const group = useRef();
  const tilt = useRef({ x: 0, y: 0 });
  const labels = useLabels();
  const parts = useMemo(() => ({ block: slab(BLOCK.w, BLOCK.d, 0.1, BLOCK.h - 0.05, 0.025) }), []);
  useDispose(parts);

  useFrame(({ clock, viewport }, frameDelta) => {
    const delta = Math.min(frameDelta, 0.05);
    const follow = reduced ? 0 : 1;
    const t = tilt.current;
    t.y = damp(t.y, (pointer.current.x * 0.16 + progress.get() * 0.5) * follow, 4, delta);
    t.x = damp(t.x, pointer.current.y * 0.08 * follow, 4, delta);
    group.current.rotation.set(0.34 + t.x, -0.56 + t.y, 0);
    group.current.position.y = Math.sin(clock.elapsedTime * 0.7 * follow) * 0.05;
    group.current.scale.setScalar(Math.min(viewport.width / 4.5, viewport.height / 4.7));
  });

  return (
    <group ref={group}>
      {labels?.map((label, i) => (
        <Block
          key={label.uuid}
          index={i}
          active={active}
          label={label}
          geometry={parts.block}
          reduced={reduced}
          onSelect={onSelect}
        />
      ))}
    </group>
  );
}

const StackScene = ({ running, ...stack }) => (
  <Canvas
    frameloop={running ? "always" : "never"}
    dpr={[1, 2]}
    camera={{ fov: 26, position: [0, 0, 11], near: 1, far: 30 }}
    gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    style={{ touchAction: "pan-y" }}
    aria-hidden="true"
  >
    <Studio />
    <directionalLight position={[-2, 4, 7]} intensity={1.5} />
    <pointLight position={[7, -3, 2]} color="#00df9a" intensity={60} />
    <Stack {...stack} />
  </Canvas>
);

export default StackScene;
