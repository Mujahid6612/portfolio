import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { agentEdges, agentNodes } from "../../data/agentFlow";
import { slab, Studio, useDispose } from "../three/shared";

// The agent as a board of blocks seen from above. Data flows along every line, and a comet
// carries the message along the path. Orbs float over the steps that can call the AI model.
const NODE = { w: 1.3, d: 0.8, h: 0.2 };
const LABEL = { w: 520, h: 320 };
const TRAVEL = 0.55; // seconds along one connection
const TRAIL = 6;
const FLOW = 3; // drops of data on each line
const RIPPLE = 0.9; // seconds
const IDS = Object.keys(agentNodes);
const AI_IDS = IDS.filter((id) => agentNodes[id].ai);
const ORB_AT = [NODE.w / 2 - 0.16, NODE.h / 2 + 0.3, -NODE.d / 2 + 0.04];
const { damp } = THREE.MathUtils;
const DARK = new THREE.Color("#1f2a25");
const HOVER = new THREE.Color("#2b3b34");
const SEEN = new THREE.Color("#2f5a49");
const GREEN = new THREE.Color("#00df9a");
const LINE = new THREE.Color("#2c3833");
const WHITE = new THREE.Color("#ffffff");
const INK = new THREE.Color("#04110c");
const ORB_IDLE = new THREE.Color("#1d4a3a");
const DROP_IDLE = new THREE.Color("#0f3a2b");
const DROP_LIT = new THREE.Color("#00df9a");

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

/** A field of dots under the board that fades out at the edges, like a circuit board */
function floorTexture(w, d) {
  const width = 1024;
  const height = Math.round((width * d) / w);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  const gap = width / (w * 4);
  ctx.fillStyle = "rgba(160,255,220,1)";
  for (let x = gap / 2; x < width; x += gap) {
    for (let y = gap / 2; y < height; y += gap) {
      ctx.beginPath();
      ctx.arc(x, y, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalCompositeOperation = "destination-in";
  const fade = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, Math.max(width, height) / 2);
  fade.addColorStop(0, "rgba(0,0,0,0.35)");
  fade.addColorStop(0.6, "rgba(0,0,0,0.15)");
  fade.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  return texture;
}

function curveFor([from, to, bend], tall) {
  const a = place(agentNodes[from].grid, tall);
  const b = place(agentNodes[to].grid, tall);
  const mid = bend ? place(bend, tall) : a.clone().lerp(b, 0.5);
  return new THREE.QuadraticBezierCurve3(a, mid, b);
}

function Board({ path, step, run, noAi, hovered, onHover, pointer, reduced, onReady }) {
  const group = useRef();
  const blocks = useRef({});
  const bodies = useRef({});
  const texts = useRef({});
  const orbs = useRef({});
  const halos = useRef({});
  const lines = useRef([]);
  const pulse = useRef();
  const trail = useRef([]);
  const light = useRef();
  const ripple = useRef();
  const drops = useRef();
  const labels = useLabels();
  const { size, camera } = useThree();
  const tall = size.width / size.height < 1.3;
  const board = boardSize(tall);
  // A tall board is seen from higher up, so its far end isn't squashed
  const view = tall ? { at: [0, 10, 3], depth: 0.95 } : { at: [0, 8, 6.5], depth: 0.78 };

  useEffect(() => {
    camera.position.set(...view.at);
    camera.lookAt(0, 0, 0);
  }, [camera, tall]); // view follows tall

  const parts = useMemo(
    () => ({
      block: slab(NODE.w, NODE.d, 0.12, NODE.h - 0.04, 0.02),
      orb: new THREE.IcosahedronGeometry(0.1, 0),
      ring: new THREE.RingGeometry(0.5, 0.54, 72),
    }),
    []
  );
  useDispose(parts);
  const glow = useMemo(glowTexture, []);
  useEffect(() => () => glow.dispose(), [glow]);
  const floor = useMemo(() => floorTexture(board.w + 4, board.d + 4), [board.w, board.d]);
  useEffect(() => () => floor.dispose(), [floor]);

  const curves = useMemo(() => agentEdges.map((edge) => curveFor(edge, tall)), [tall]);
  const tubes = useMemo(() => curves.map((curve) => new THREE.TubeGeometry(curve, 40, 0.022, 8, false)), [curves]);
  useEffect(() => () => tubes.forEach((t) => t.dispose()), [tubes]);

  const flow = useMemo(() => {
    const count = agentEdges.length * FLOW;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    return geometry;
  }, []);
  useEffect(() => () => flow.dispose(), [flow]);

  // Where the comet is: which step it is heading for, and how far along
  const travel = useRef({ step: -1, t: 1, run, intro: reduced ? 0 : 1, reached: -1, ripple: RIPPLE });
  const tint = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    if (labels) onReady();
  }, [labels, onReady]);

  useFrame(({ clock, viewport }, frameDelta) => {
    if (!labels) return;
    const delta = Math.min(frameDelta, 0.05);
    const time = clock.elapsedTime;
    const motion = reduced ? 0 : 1;
    const s = travel.current;
    if (s.run !== run) Object.assign(s, { run, step: -1, t: 1, reached: -1 });
    if (step !== s.step) Object.assign(s, { step, t: reduced || step < s.step || step === 0 ? 1 : 0 });
    s.t = Math.min(1, s.t + delta / TRAVEL);
    s.intro = damp(s.intro, 0, 2.2, delta);
    const reached = s.t >= 1 ? s.step : s.step - 1;

    // A ripple spreads from each step as the message arrives
    if (reached !== s.reached) {
      s.reached = reached;
      if (reached >= 0 && !reduced) {
        s.ripple = 0;
        const at = place(agentNodes[path[reached]].grid, tall);
        ripple.current.position.set(at.x, 0.02, at.z);
      }
    }
    s.ripple += delta;
    const spread = 1 + Math.min(s.ripple / RIPPLE, 1) * 1.6;
    ripple.current.scale.set(spread * 1.35, spread * 0.9, 1);
    ripple.current.material.opacity = Math.max(0, 1 - s.ripple / RIPPLE) * 0.9;

    // Fit the board to the box, with a little tilt towards the mouse
    group.current.scale.setScalar(Math.min(viewport.width / (board.w + 0.9), viewport.height / (board.d * view.depth + 1)));
    group.current.rotation.y = damp(group.current.rotation.y, pointer.current.x * 0.12 * motion, 4, delta);
    group.current.rotation.x = damp(group.current.rotation.x, pointer.current.y * 0.07 * motion, 4, delta);
    group.current.position.y = Math.sin(time * 0.7) * 0.04 * motion;

    const blend = 1 - Math.exp(-delta * 9);
    IDS.forEach((id, i) => {
      const at = path.indexOf(id);
      const target = place(agentNodes[id].grid, tall);
      const current = at !== -1 && at === reached;
      const seen = at !== -1 && at < reached;
      const over = hovered === id;
      const block = blocks.current[id];
      const delay = Math.max(0, s.intro - i * 0.06);
      block.position.x = damp(block.position.x, target.x, 6, delta);
      block.position.z = damp(block.position.z, target.z, 6, delta);
      block.position.y = damp(block.position.y, current ? 0.16 : over ? 0.08 : 0, 8, delta) - delay * 3;
      bodies.current[id].color.lerp(current ? GREEN : seen ? SEEN : over ? HOVER : DARK, blend);
      texts.current[id].color.lerp(current ? INK : WHITE, blend);

      // AI orbs spin up and glow while the model is being called
      const orb = orbs.current[id];
      if (!orb) return;
      const called = !noAi.includes(id);
      orb.userData.heat = damp(orb.userData.heat ?? 0, current && called ? 1 : 0, 5, delta);
      const heat = orb.userData.heat;
      orb.rotation.y += delta * (0.6 + heat * 5) * motion;
      orb.rotation.x += delta * (0.3 + heat * 2) * motion;
      orb.position.y = ORB_AT[1] + Math.sin(time * 2 + i) * 0.03 * motion + heat * 0.08;
      orb.scale.setScalar(1 + heat * 0.45);
      orb.material.emissive.copy(ORB_IDLE).lerp(GREEN, Math.max(heat, seen && called ? 0.45 : 0));
      orb.material.emissiveIntensity = 0.8 + heat * 2.2;
      const halo = halos.current[id];
      halo.position.y = orb.position.y;
      halo.material.opacity = 0.12 + heat * 0.88;
      halo.scale.setScalar(0.45 + heat * 0.5);
    });

    // Lines light up once the message has passed along them
    const lit = agentEdges.map(([from, to]) => {
      const a = path.indexOf(from);
      const b = path.indexOf(to);
      return a !== -1 && b === a + 1 && b <= reached;
    });
    agentEdges.forEach(([from, to], i) => {
      const a = path.indexOf(from);
      const b = path.indexOf(to);
      const going = a !== -1 && b === a + 1 && b === s.step && s.t < 1;
      lines.current[i].color.lerp(lit[i] ? GREEN : going ? SEEN : LINE, 1 - Math.exp(-delta * 10));
    });

    // Drops of data keep flowing along every line, brighter where the message went
    const positions = flow.attributes.position;
    const colors = flow.attributes.color;
    curves.forEach((curve, i) => {
      tint.copy(lit[i] ? DROP_LIT : DROP_IDLE);
      for (let k = 0; k < FLOW; k += 1) {
        const n = i * FLOW + k;
        const p = curve.getPointAt((time * 0.28 * motion + k / FLOW + i * 0.17) % 1);
        positions.setXYZ(n, p.x, 0.05, p.z);
        colors.setXYZ(n, tint.r, tint.g, tint.b);
      }
    });
    positions.needsUpdate = true;
    colors.needsUpdate = true;
    drops.current.visible = s.intro < 0.3;

    // The comet follows the connection it is on, with a fading tail
    const from = path[s.step - 1];
    const to = path[s.step];
    const edge = agentEdges.findIndex(([a, b]) => a === from && b === to);
    const moving = edge !== -1 && s.t < 1 && s.intro < 0.2;
    pulse.current.visible = moving;
    light.current.intensity = damp(light.current.intensity, moving ? 2.2 : 0, 8, delta);
    if (moving) {
      const head = curves[edge].getPointAt(s.t);
      pulse.current.position.set(head.x, 0.12, head.z);
      light.current.position.set(head.x, 0.9, head.z);
    }
    trail.current.forEach((sprite, k) => {
      const back = s.t - (k + 1) * 0.045;
      sprite.visible = moving && back > 0;
      if (!sprite.visible) return;
      const p = curves[edge].getPointAt(back);
      sprite.position.set(p.x, 0.12, p.z);
    });
  });

  if (!labels) return null;

  return (
    <group ref={group}>
      <mesh position-y={-0.14} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[board.w + 4, board.d + 4]} />
        <meshBasicMaterial map={floor} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      {agentEdges.map(([from, to], i) => (
        <mesh key={`${from}-${to}`} geometry={tubes[i]}>
          <meshBasicMaterial ref={(m) => (lines.current[i] = m)} color={LINE} toneMapped={false} />
        </mesh>
      ))}
      <points ref={drops} geometry={flow}>
        <pointsMaterial
          map={glow}
          size={0.22}
          vertexColors
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </points>
      <mesh ref={ripple} geometry={parts.ring} rotation-x={-Math.PI / 2}>
        <meshBasicMaterial color={GREEN} transparent opacity={0} depthWrite={false} toneMapped={false} />
      </mesh>
      {IDS.map((id) => (
        <group key={id} ref={(g) => (blocks.current[id] = g)} position={place(agentNodes[id].grid, tall).toArray()}>
          <mesh
            geometry={parts.block}
            rotation-x={-Math.PI / 2}
            onPointerOver={(e) => {
              e.stopPropagation();
              onHover(id);
            }}
            onPointerOut={() => onHover(null)}
            onClick={(e) => {
              e.stopPropagation();
              onHover(id);
            }}
          >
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
          {AI_IDS.includes(id) && (
            <>
              <sprite ref={(g) => (halos.current[id] = g)} position={ORB_AT}>
                <spriteMaterial map={glow} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
              </sprite>
              <mesh ref={(m) => (orbs.current[id] = m)} geometry={parts.orb} position={ORB_AT}>
                <meshStandardMaterial color="#0b1a14" emissive={ORB_IDLE} flatShading roughness={0.3} toneMapped={false} />
              </mesh>
            </>
          )}
        </group>
      ))}
      <sprite ref={pulse}>
        <spriteMaterial map={glow} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>
      {Array.from({ length: TRAIL }, (_, k) => (
        <sprite key={k} ref={(g) => (trail.current[k] = g)} scale={0.75 * (1 - k / TRAIL)}>
          <spriteMaterial
            map={glow}
            transparent
            opacity={0.7 * (1 - k / TRAIL)}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </sprite>
      ))}
      <pointLight ref={light} color="#00df9a" intensity={0} distance={2.6} decay={1.5} />
    </group>
  );
}

const AgentScene = ({ running, onHover, ...board }) => (
  <Canvas
    frameloop={running ? "always" : "never"}
    dpr={[1, 2]}
    camera={{ fov: 30, position: [0, 8, 6.5], near: 1, far: 40 }}
    gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    onPointerMissed={() => onHover(null)}
    aria-hidden="true"
  >
    <Studio />
    <directionalLight position={[-3, 8, 4]} intensity={1.4} />
    <pointLight position={[0, 2.5, 0]} color="#00df9a" intensity={8} />
    <Board {...board} onHover={onHover} />
  </Canvas>
);

export default AgentScene;
