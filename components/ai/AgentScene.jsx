import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { agentEdges, agentNodes } from "../../data/agentFlow";
import { slab, Studio, useDispose } from "../three/shared";

// The agent as a board of blocks seen from above. A light carries the message along the path.
const NODE = { w: 1.3, d: 0.8, h: 0.2 };
const LABEL = { w: 520, h: 320 };
const TRAVEL = 0.55; // seconds along one connection
const IDS = Object.keys(agentNodes);
const { damp } = THREE.MathUtils;
const DARK = new THREE.Color("#1f2a25");
const SEEN = new THREE.Color("#2f5a49");
const GREEN = new THREE.Color("#00df9a");
const LINE = new THREE.Color("#2c3833");
const WHITE = new THREE.Color("#ffffff");
const INK = new THREE.Color("#04110c");

/** Grid place → point on the board. Wide boxes run left to right, tall ones top to bottom. */
function place([c, r], tall) {
  return tall ? new THREE.Vector3(-r * 1.55, 0, (c - 2.5) * 1.3) : new THREE.Vector3((c - 2.5) * 1.8, 0, -r * 1.45);
}

function boardSize(tall) {
  return tall ? { w: 2 * 1.55 + NODE.w, d: 5 * 1.3 + NODE.d } : { w: 5 * 1.8 + NODE.w, d: 2 * 1.45 + NODE.d };
}

function drawLabel({ label, tag, ai }) {
  const canvas = document.createElement("canvas");
  canvas.width = LABEL.w;
  canvas.height = LABEL.h;
  const ctx = canvas.getContext("2d");
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fff";
  ctx.font = '700 84px "Bricolage Grotesque", sans-serif';
  ctx.fillText(label, LABEL.w / 2, LABEL.h * 0.4);
  ctx.font = '600 60px Geist, sans-serif';
  ctx.globalAlpha = ai ? 1 : 0.7;
  ctx.fillText(tag, LABEL.w / 2, LABEL.h * 0.74);
  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 16;
  return texture;
}

/** The labels, drawn once the web fonts are ready */
function useLabels() {
  const [labels, setLabels] = useState(null);
  useEffect(() => {
    let live = true;
    let made = {};
    Promise.allSettled([
      document.fonts.load('700 84px "Bricolage Grotesque"'),
      document.fonts.load("600 60px Geist"),
    ]).then(() => {
      if (!live) return;
      made = Object.fromEntries(IDS.map((id) => [id, drawLabel(agentNodes[id])]));
      setLabels(made);
    });
    return () => {
      live = false;
      Object.values(made).forEach((t) => t.dispose());
    };
  }, []);
  return labels;
}

function glowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(160,255,220,1)");
  g.addColorStop(0.25, "rgba(0,223,154,0.55)");
  g.addColorStop(1, "rgba(0,223,154,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

function curveFor([from, to, bend], tall) {
  const a = place(agentNodes[from].grid, tall);
  const b = place(agentNodes[to].grid, tall);
  const mid = bend ? place(bend, tall) : a.clone().lerp(b, 0.5);
  return new THREE.QuadraticBezierCurve3(a, mid, b);
}

function Board({ path, step, run, pointer, reduced, onReady }) {
  const group = useRef();
  const blocks = useRef({});
  const bodies = useRef({});
  const texts = useRef({});
  const lines = useRef([]);
  const pulse = useRef();
  const labels = useLabels();
  const { size } = useThree();
  const tall = size.width / size.height < 1.3;

  const parts = useMemo(() => ({ block: slab(NODE.w, NODE.d, 0.12, NODE.h - 0.04, 0.02) }), []);
  useDispose(parts);
  const glow = useMemo(glowTexture, []);
  useEffect(() => () => glow.dispose(), [glow]);

  const curves = useMemo(() => agentEdges.map((edge) => curveFor(edge, tall)), [tall]);
  const tubes = useMemo(() => curves.map((curve) => new THREE.TubeGeometry(curve, 40, 0.022, 8, false)), [curves]);
  useEffect(() => () => tubes.forEach((t) => t.dispose()), [tubes]);

  // Where the light is: which step it is heading for, and how far along
  const travel = useRef({ step: 0, t: 1, run, intro: reduced ? 0 : 1 });

  useEffect(() => {
    if (labels) onReady();
  }, [labels, onReady]);

  useFrame(({ clock, viewport }, frameDelta) => {
    if (!labels) return;
    const delta = Math.min(frameDelta, 0.05);
    const s = travel.current;
    if (s.run !== run) Object.assign(s, { run, step: 0, t: 1 });
    if (step !== s.step) Object.assign(s, { step, t: reduced || step < s.step ? 1 : 0 });
    s.t = Math.min(1, s.t + delta / TRAVEL);
    s.intro = damp(s.intro, 0, 2.2, delta);
    const reached = s.t >= 1 ? s.step : s.step - 1;

    // Fit the board to the box, with a little tilt towards the mouse
    const board = boardSize(tall);
    group.current.scale.setScalar(Math.min(viewport.width / (board.w + 0.5), viewport.height / (board.d * 0.78 + 1)));
    const follow = reduced ? 0 : 1;
    group.current.rotation.y = damp(group.current.rotation.y, pointer.current.x * 0.1 * follow, 4, delta);
    group.current.rotation.x = damp(group.current.rotation.x, pointer.current.y * 0.06 * follow, 4, delta);
    group.current.position.y = Math.sin(clock.elapsedTime * 0.7 * follow) * 0.04;

    IDS.forEach((id, i) => {
      const at = path.indexOf(id);
      const target = place(agentNodes[id].grid, tall);
      const current = at !== -1 && at === reached;
      const seen = at !== -1 && at < reached;
      const block = blocks.current[id];
      const delay = Math.max(0, s.intro - i * 0.06);
      block.position.x = damp(block.position.x, target.x, 6, delta);
      block.position.z = damp(block.position.z, target.z, 6, delta);
      block.position.y = damp(block.position.y, current ? 0.16 : 0, 8, delta) - delay * 3;
      const body = bodies.current[id];
      body.color.lerp(current ? GREEN : seen ? SEEN : DARK, 1 - Math.exp(-delta * 9));
      texts.current[id].color.lerp(current ? INK : WHITE, 1 - Math.exp(-delta * 9));
    });

    agentEdges.forEach(([from, to], i) => {
      const a = path.indexOf(from);
      const b = path.indexOf(to);
      const onPath = a !== -1 && b === a + 1;
      const lit = onPath && b <= reached;
      const going = onPath && b === s.step && s.t < 1;
      const material = lines.current[i];
      material.color.lerp(lit ? GREEN : going ? SEEN : LINE, 1 - Math.exp(-delta * 10));
    });

    // The light follows the connection it is on, then rests on the step it reached
    const from = path[s.step - 1];
    const to = path[s.step];
    const edge = agentEdges.findIndex(([a, b]) => a === from && b === to);
    const spot = edge !== -1 && s.t < 1 ? curves[edge].getPointAt(s.t) : place(agentNodes[to].grid, tall);
    // Only shown while moving: at rest the green block marks the step
    pulse.current.position.set(spot.x, 0.12, spot.z);
    pulse.current.visible = s.intro < 0.2 && s.t < 1;
  });

  if (!labels) return null;

  return (
    <group ref={group}>
      {agentEdges.map(([from, to], i) => (
        <mesh key={`${from}-${to}`} geometry={tubes[i]}>
          <meshBasicMaterial ref={(m) => (lines.current[i] = m)} color={LINE} toneMapped={false} />
        </mesh>
      ))}
      {IDS.map((id) => (
        <group
          key={id}
          ref={(g) => (blocks.current[id] = g)}
          position={place(agentNodes[id].grid, tall).toArray()}
        >
          <mesh geometry={parts.block} rotation-x={-Math.PI / 2}>
            <meshStandardMaterial ref={(m) => (bodies.current[id] = m)} color={DARK} roughness={0.45} metalness={0.3} />
          </mesh>
          <mesh position-y={NODE.h / 2 + 0.003} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[NODE.w, (NODE.w * LABEL.h) / LABEL.w]} />
            <meshBasicMaterial
              ref={(m) => (texts.current[id] = m)}
              map={labels[id]}
              transparent
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}
      <sprite ref={pulse} scale={0.9}>
        <spriteMaterial map={glow} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>
    </group>
  );
}

const AgentScene = ({ running, ...board }) => (
  <Canvas
    frameloop={running ? "always" : "never"}
    dpr={[1, 2]}
    camera={{ fov: 30, position: [0, 8, 6.5], near: 1, far: 40 }}
    gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    style={{ pointerEvents: "none" }}
    aria-hidden="true"
  >
    <Studio />
    <directionalLight position={[-3, 8, 4]} intensity={1.4} />
    <pointLight position={[0, 2.5, 0]} color="#00df9a" intensity={8} />
    <Board {...board} />
  </Canvas>
);

export default AgentScene;
