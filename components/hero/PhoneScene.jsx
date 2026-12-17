import React, { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { phoneScreens } from "../../data/phoneScreens";
import { roundedRect, ScreenMaterial, slab, Studio, useDispose } from "../three/shared";

// Phone proportions, in units of the screen width
const SCREEN = { w: 1, h: 1624 / 750, r: 0.135 };
const BODY = { w: 1.08, h: SCREEN.h + 0.08, r: 0.172, depth: 0.075, bevel: 0.022 };
const FRONT = BODY.depth / 2 + BODY.bevel;
const REST = { x: 0.07, y: -0.5, z: 0.05 };
const { damp } = THREE.MathUtils;

const waveVertex = /* glsl */ `
  uniform float uTime;
  uniform float uDpr;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    float wave = sin(p.x * 0.9 + uTime * 0.55) * 0.16 + sin(p.z * 1.3 - uTime * 0.4 + p.x * 0.35) * 0.14;
    p.y += wave;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uDpr * 26.0 / -mv.z;
    float edge = smoothstep(8.0, 3.0, abs(p.x)) * smoothstep(-7.0, -1.0, p.z) * smoothstep(3.2, 1.0, p.z);
    vAlpha = edge * (0.6 + wave * 2.0);
  }
`;

const waveFragment = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(uColor, smoothstep(0.5, 0.15, d) * max(vAlpha, 0.0));
    #include <colorspace_fragment>
  }
`;

function Wave({ reduced }) {
  const material = useRef();
  const dpr = useThree((s) => s.viewport.dpr);
  const positions = useMemo(() => {
    const cols = 84;
    const rows = 46;
    const out = new Float32Array(cols * rows * 3);
    let i = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        out[i++] = (c / (cols - 1) - 0.5) * 16;
        out[i++] = 0;
        out[i++] = (r / (rows - 1)) * 10 - 7;
      }
    }
    return out;
  }, []);
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uDpr: { value: 1 }, uColor: { value: new THREE.Color("#00df9a") } }),
    []
  );
  useFrame((_, delta) => {
    material.current.uniforms.uDpr.value = dpr;
    if (!reduced) material.current.uniforms.uTime.value += Math.min(delta, 0.05);
  });
  return (
    <points position={[0, -2.1, 0]} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={positions.length / 3} array={positions} itemSize={3} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={waveVertex}
        fragmentShader={waveFragment}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function Phone({ active, anchorRef, drag, pointer, reduced, onReady }) {
  const group = useRef();
  const spin = useRef({ x: 0, y: reduced ? 0 : -2.4, scale: reduced ? 1 : 0.8 });
  const textures = useLoader(THREE.TextureLoader, phoneScreens.map((s) => s.src));

  const parts = useMemo(
    () => ({
      body: slab(BODY.w, BODY.h, BODY.r, BODY.depth, BODY.bevel),
      glass: new THREE.ShapeGeometry(roundedRect(BODY.w - 0.03, BODY.h - 0.03, BODY.r - 0.012), 20),
      screen: new THREE.ShapeGeometry(roundedRect(SCREEN.w, SCREEN.h, SCREEN.r), 20),
      island: new THREE.ShapeGeometry(roundedRect(0.305, 0.088, 0.0439), 12),
      bump: slab(0.46, 0.46, 0.13, 0.02, 0.012),
      button: slab(0.03, 0.17, 0.0149, 0.02, 0.004),
    }),
    []
  );
  useDispose(parts);

  useEffect(() => {
    onReady();
  }, [onReady]);

  useFrame(({ clock, gl, viewport }, frameDelta) => {
    const delta = Math.min(frameDelta, 0.05);
    // Sit exactly over the empty box the page layout reserves for the phone
    const box = anchorRef.current?.getBoundingClientRect();
    if (!box) return;
    const canvas = gl.domElement.getBoundingClientRect();
    const unit = viewport.height / canvas.height;
    const s = spin.current;
    const t = reduced ? 0 : clock.elapsedTime;
    group.current.position.set(
      (box.left + box.width / 2 - canvas.left - canvas.width / 2) * unit,
      -(box.top + box.height / 2 - canvas.top - canvas.height / 2) * unit + Math.sin(t * 0.9) * 0.05,
      0
    );

    // After a drag, settle on the nearest full turn
    if (!drag.current.active) drag.current.y = Math.round(drag.current.y / (Math.PI * 2)) * Math.PI * 2;
    const ease = drag.current.active ? 14 : 3;
    const follow = reduced ? 0 : 1;
    s.y = damp(s.y, drag.current.y + pointer.current.x * 0.28 * follow, ease, delta);
    s.x = damp(s.x, pointer.current.y * 0.14 * follow, ease, delta);
    s.scale = damp(s.scale, 1, 3, delta);
    group.current.rotation.set(REST.x + s.x, REST.y + s.y, REST.z + Math.sin(t * 0.6) * 0.015 * follow);
    group.current.scale.setScalar(((box.height * unit) / BODY.h) * 0.94 * s.scale);
  });

  return (
    <group ref={group}>
      <mesh geometry={parts.body}>
        <meshStandardMaterial color="#c9d1cd" metalness={0.85} roughness={0.3} envMapIntensity={2.6} />
      </mesh>
      {/* Front */}
      <mesh geometry={parts.glass} position-z={FRONT + 0.0006}>
        <meshStandardMaterial color="#020303" metalness={0.2} roughness={0.2} />
      </mesh>
      <mesh geometry={parts.screen} position-z={FRONT + 0.002}>
        <ScreenMaterial textures={textures} active={active} width={SCREEN.w} height={SCREEN.h} reduced={reduced} />
      </mesh>
      <mesh geometry={parts.island} position={[0, SCREEN.h / 2 - 0.082, FRONT + 0.0035]}>
        <meshBasicMaterial color="#000" />
      </mesh>
      {/* Back */}
      <mesh geometry={parts.glass} position-z={-FRONT - 0.0006} rotation-y={Math.PI}>
        <meshStandardMaterial color="#101513" metalness={0.5} roughness={0.42} />
      </mesh>
      <group position={[0.25, SCREEN.h / 2 - 0.27, -FRONT - 0.012]} rotation-y={Math.PI}>
        <mesh geometry={parts.bump}>
          <meshStandardMaterial color="#1a211e" metalness={0.6} roughness={0.35} />
        </mesh>
        {[
          [-0.1, 0.1],
          [-0.1, -0.1],
          [0.1, 0],
        ].map(([x, y]) => (
          <mesh key={`${x}${y}`} position={[x, y, 0.032]} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.075, 0.078, 0.026, 32]} />
            <meshStandardMaterial color="#050706" metalness={0.9} roughness={0.12} />
          </mesh>
        ))}
      </group>
      {/* Side buttons */}
      <mesh geometry={parts.button} position={[BODY.w / 2 + 0.002, 0.36, 0]} scale-y={1.5}>
        <meshStandardMaterial color="#c9d1cd" metalness={0.85} roughness={0.3} envMapIntensity={2.6} />
      </mesh>
      {[0.52, 0.28].map((y) => (
        <mesh key={y} geometry={parts.button} position={[-BODY.w / 2 - 0.002, y, 0]}>
          <meshStandardMaterial color="#c9d1cd" metalness={0.85} roughness={0.3} envMapIntensity={2.6} />
        </mesh>
      ))}
    </group>
  );
}

const PhoneScene = ({ running, reduced, ...phone }) => (
  <Canvas
    frameloop={running ? "always" : "never"}
    dpr={[1, 1.75]}
    camera={{ fov: 28, position: [0, 0, 10], near: 1, far: 30 }}
    gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    style={{ pointerEvents: "none" }}
    aria-hidden="true"
  >
    <Studio />
    <directionalLight position={[4, 5, 6]} intensity={1.6} />
    <pointLight position={[-3, 1, -2.5]} color="#00df9a" intensity={60} />
    <pointLight position={[3.5, -2, -2]} color="#00df9a" intensity={30} />
    <Wave reduced={reduced} />
    <Suspense fallback={null}>
      <Phone reduced={reduced} {...phone} />
    </Suspense>
  </Canvas>
);

export default PhoneScene;
