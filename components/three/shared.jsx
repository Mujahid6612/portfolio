import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/** Pieces used by both 3D devices: the phone in the hero and the laptop */

export function roundedRect(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** A rounded plate with soft edges, centred on the origin */
export function slab(w, h, r, depth, bevel) {
  const geometry = new THREE.ExtrudeGeometry(roundedRect(w - bevel * 2, h - bevel * 2, r - bevel), {
    depth,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 5,
    curveSegments: 20,
  });
  geometry.center();
  return geometry;
}

/** Frees the geometries when the scene goes away */
export function useDispose(geometries) {
  useEffect(() => () => Object.values(geometries).forEach((g) => g.dispose()), [geometries]);
}

/** Soft studio reflections on the metal and glass, no image download needed */
export function Studio() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const target = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = target.texture;
    return () => {
      scene.environment = null;
      target.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

const screenVertex = /* glsl */ `
  uniform vec2 uSize;
  varying vec2 vUv;
  void main() {
    vUv = position.xy / uSize + 0.5;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Slides from one picture to the next, like a swipe
const screenFragment = /* glsl */ `
  uniform sampler2D uFrom;
  uniform sampler2D uTo;
  uniform float uProgress;
  uniform float uPower;
  varying vec2 vUv;
  void main() {
    vec3 from = texture2D(uFrom, vec2(vUv.x + uProgress, vUv.y)).rgb;
    vec3 to = texture2D(uTo, vec2(vUv.x + uProgress - 1.0, vUv.y)).rgb;
    gl_FragColor = vec4((vUv.x + uProgress < 1.0 ? from : to) * uPower, 1.0);
    #include <colorspace_fragment>
  }
`;

/**
 * Material for a device screen. Swipes to `textures[active]` when it changes.
 * `power` is an optional ref from 0 (screen off) to 1 (on).
 */
export function ScreenMaterial({ textures, active, width, height, reduced, power }) {
  const material = useRef();

  const uniforms = useMemo(() => {
    textures.forEach((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      t.needsUpdate = true;
    });
    return {
      uFrom: { value: textures[0] },
      uTo: { value: textures[0] },
      uProgress: { value: 0 },
      uPower: { value: 1 },
      uSize: { value: new THREE.Vector2(width, height) },
    };
  }, [textures, width, height]);

  useEffect(() => {
    const u = material.current.uniforms;
    if (u.uTo.value === textures[active]) return;
    u.uFrom.value = u.uTo.value;
    u.uTo.value = textures[active];
    u.uProgress.value = reduced ? 1 : 0;
  }, [active, textures, reduced]);

  useFrame((_, delta) => {
    const u = material.current.uniforms;
    u.uProgress.value =
      u.uFrom.value === u.uTo.value ? 0 : THREE.MathUtils.damp(u.uProgress.value, 1, 6, Math.min(delta, 0.05));
    if (power) u.uPower.value = power.current;
  });

  return <shaderMaterial ref={material} uniforms={uniforms} vertexShader={screenVertex} fragmentShader={screenFragment} />;
}
