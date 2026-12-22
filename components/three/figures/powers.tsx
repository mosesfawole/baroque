"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, type ReactNode, type RefObject } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { seeded } from "../pieces/shared";
import { POWER_EVENT } from "./event";

export interface Hold {
  held: boolean;
  /** Where the figure was touched, and where the pointer is now. */
  start: THREE.Vector3;
  now: THREE.Vector3;
  normal: THREE.Vector3;
}

/** Follows a press on the figure. Pressing empty space still turns the view. */
function useHold(demo: { point: [number, number, number]; pull?: [number, number, number] }) {
  const get = useThree((state) => state.get);
  const hold = useRef<Hold>({ held: false, start: new THREE.Vector3(), now: new THREE.Vector3(), normal: new THREE.Vector3(0, 0, 1) });
  const stop = useRef<(() => void) | null>(null);

  const onPointerDown = useCallback((event: ThreeEvent<PointerEvent>) => {
    if (hold.current.held) return;
    event.stopPropagation();
    const { camera, gl, controls } = get();
    const state = hold.current;
    const orbit = controls as unknown as { enabled: boolean } | null;
    const pointer = event.pointerId;
    const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(camera.getWorldDirection(new THREE.Vector3()), event.point);
    const ray = new THREE.Raycaster();
    state.held = true;
    state.start.copy(event.point);
    state.now.copy(event.point);
    if (event.face) state.normal.copy(event.face.normal).transformDirection(event.object.matrixWorld);
    if (orbit) orbit.enabled = false;

    const move = (e: PointerEvent) => {
      if (e.pointerId !== pointer) return;
      const box = gl.domElement.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2), camera);
      ray.ray.intersectPlane(plane, state.now);
    };
    // Keeps the page still while a finger is on the figure.
    const keepStill = (e: TouchEvent) => { if (e.cancelable) e.preventDefault(); };
    const end = (e?: PointerEvent) => {
      if (e && e.pointerId !== pointer) return;
      state.held = false;
      if (orbit) orbit.enabled = true;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      gl.domElement.removeEventListener("touchmove", keepStill);
      stop.current = null;
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    gl.domElement.addEventListener("touchmove", keepStill, { passive: false });
    stop.current = () => end();
  }, [get]);

  useEffect(() => {
    let timer = 0;
    const show = () => {
      const state = hold.current;
      if (state.held) return;
      state.held = true;
      state.start.set(...demo.point);
      state.now.copy(state.start).add(new THREE.Vector3(...(demo.pull ?? [0, 0, 0])));
      state.normal.set(0, 0.2, 1).normalize();
      timer = window.setTimeout(() => { state.held = false; }, 1100);
    };
    window.addEventListener(POWER_EVENT, show);
    return () => { window.removeEventListener(POWER_EVENT, show); window.clearTimeout(timer); stop.current?.(); };
    // The demo values are fixed for each figure.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { hold, onPointerDown };
}

const pointerCursor = {
  onPointerOver: () => { document.body.style.cursor = "grab"; },
  onPointerOut: () => { document.body.style.cursor = ""; },
};

/** Adds a small piece of shader code to every material in the group. */
function usePatched(group: RefObject<THREE.Group | null>, key: string, patch: (shader: { vertexShader: string; fragmentShader: string; uniforms: Record<string, THREE.IUniform> }) => void) {
  useLayoutEffect(() => {
    group.current?.traverse((node) => {
      const mesh = node as THREE.Mesh;
      if (!mesh.isMesh) return;
      const material = mesh.material as THREE.Material;
      material.onBeforeCompile = patch;
      material.customProgramCacheKey = () => key;
      material.needsUpdate = true;
    });
  }, [group, key, patch]);
}

/** Rubber: any part can be pulled, and it snaps back. */
export function Stretchy({ children, onStretch }: { children: ReactNode; onStretch: (stretching: boolean) => void }) {
  const group = useRef<THREE.Group>(null);
  const { hold, onPointerDown } = useHold({ point: [0.35, 1.2, 0.35], pull: [0.5, 0.75, 0.2] });
  const speed = useRef(new THREE.Vector3());
  const uniforms = useRef({ uGrab: { value: new THREE.Vector3() }, uPull: { value: new THREE.Vector3() } });
  const patch = useCallback((shader: { vertexShader: string; uniforms: Record<string, THREE.IUniform> }) => {
    Object.assign(shader.uniforms, uniforms.current);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform vec3 uGrab;\nuniform vec3 uPull;")
      .replace("#include <project_vertex>", `
        vec4 rubber = modelMatrix * vec4(transformed, 1.0);
        rubber.xyz += uPull * (1.0 - smoothstep(0.16, 1.0, distance(rubber.xyz, uGrab)));
        vec4 mvPosition = viewMatrix * rubber;
        gl_Position = projectionMatrix * mvPosition;`);
  }, []);
  usePatched(group, "rubber", patch);
  useFrame((_, delta) => {
    const { uGrab, uPull } = uniforms.current;
    const step = Math.min(delta, 1 / 30);
    if (hold.current.held) {
      uGrab.value.copy(hold.current.start);
      const target = hold.current.now.clone().sub(hold.current.start).clampLength(0, 2.4);
      uPull.value.lerp(target, 1 - Math.exp(-step * 22));
      speed.current.set(0, 0, 0);
    } else {
      // A loose spring, so it overshoots and wobbles.
      for (let i = 0; i < 2; i += 1) {
        speed.current.addScaledVector(uPull.value, -230 * (step / 2)).multiplyScalar(Math.exp(-7 * (step / 2)));
        uPull.value.addScaledVector(speed.current, step / 2);
      }
    }
    onStretch(hold.current.held || uPull.value.length() > 0.02);
  });
  return <group ref={group} onPointerDown={onPointerDown} {...pointerCursor}>{children}</group>;
}

/** Sand: the body crumbles while held. The amount runs from 0 (solid) to 1 (sand). */
export function Crumbling({ children, onCrumble }: { children: ReactNode; onCrumble: (amount: number) => void }) {
  const group = useRef<THREE.Group>(null);
  const { hold, onPointerDown } = useHold({ point: [0, 0.3, 0.3] });
  const uniforms = useRef({ uCrumble: { value: 0 } });
  const amount = useRef(0);
  const patch = useCallback((shader: { vertexShader: string; fragmentShader: string; uniforms: Record<string, THREE.IUniform> }) => {
    Object.assign(shader.uniforms, uniforms.current);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vGrain;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvGrain = (modelMatrix * vec4(position, 1.0)).xyz;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vGrain;\nuniform float uCrumble;")
      .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
        float grain = fract(sin(dot(floor(vGrain * 34.0), vec3(12.99, 78.23, 37.72))) * 43758.55);
        if (uCrumble > 0.001 && grain * 0.6 + (1.5 - vGrain.y) * 0.15 < uCrumble * 1.1) discard;`);
  }, []);
  usePatched(group, "crumble", patch);
  useFrame((_, delta) => {
    const next = THREE.MathUtils.damp(amount.current, hold.current.held ? 1 : 0, hold.current.held ? 3.2 : 2.2, Math.min(delta, 0.05));
    amount.current = next < 0.002 ? 0 : next;
    uniforms.current.uCrumble.value = amount.current;
    onCrumble(amount.current);
  });
  return <group ref={group} onPointerDown={onPointerDown} {...pointerCursor}>{children}</group>;
}

/** Blades or thorns that burst out of the exact spot being touched. */
export function Bursting({ children, color, kind, onPower }: { children: ReactNode; color: string; kind: "blade" | "thorn"; onPower: (power: number) => void }) {
  const spikes = useRef<THREE.Group>(null);
  const power = useRef(0);
  const { hold, onPointerDown } = useHold({ point: [0, 0.25, 0.3] });
  const layout = useMemo(() => {
    const random = seeded(kind === "blade" ? 5 : 9);
    return Array.from({ length: kind === "blade" ? 9 : 22 }, () => ({
      lean: [(random() - 0.5) * 1.9, 0, (random() - 0.5) * 1.9] as [number, number, number],
      shift: [(random() - 0.5) * 0.3, 0, (random() - 0.5) * 0.3] as [number, number, number],
      length: 0.6 + random() * 0.55,
    }));
  }, [kind]);
  useFrame((_, delta) => {
    const { held, now, start, normal } = hold.current;
    power.current = THREE.MathUtils.damp(power.current, held ? 1 : 0, held ? 14 : 6, Math.min(delta, 0.05));
    onPower(power.current);
    if (!spikes.current) return;
    if (held) {
      spikes.current.position.copy(start).addScaledVector(normal, -0.08);
      const aim = normal.clone().addScaledVector(now.clone().sub(start), 0.9).normalize();
      spikes.current.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), aim);
    }
    spikes.current.visible = power.current > 0.01;
    spikes.current.scale.setScalar(Math.max(0.001, power.current));
  });
  return (
    <>
      <group onPointerDown={onPointerDown} {...pointerCursor}>{children}</group>
      <group ref={spikes} visible={false}>
        {layout.map((spike, i) => (
          <group key={i} position={spike.shift} rotation={spike.lean}>
            <mesh position={[0, spike.length / 2, 0]} scale={[1, 1, kind === "blade" ? 0.25 : 1]}>
              <coneGeometry args={[kind === "blade" ? 0.12 : 0.05, spike.length, kind === "blade" ? 4 : 12]} />
              <meshStandardMaterial color={color} metalness={kind === "blade" ? 0.45 : 0} roughness={0.28} flatShading={kind === "blade"} />
            </mesh>
          </group>
        ))}
      </group>
    </>
  );
}

/** The general version: reports how strongly the figure is held, and where, on every frame. */
export type PowerFrame = (amount: number, hold: Hold, time: number, step: number) => void;

export function Touchable({ children, at = [0, 0.3, 0.3], pull, attack = 9, release = 5, onPower }: {
  children: ReactNode; at?: [number, number, number]; pull?: [number, number, number]; attack?: number; release?: number; onPower: PowerFrame;
}) {
  const { hold, onPointerDown } = useHold({ point: at, pull });
  const amount = useRef(0);
  useFrame(({ clock }, delta) => {
    const step = Math.min(delta, 0.05);
    const next = THREE.MathUtils.damp(amount.current, hold.current.held ? 1 : 0, hold.current.held ? attack : release, step);
    amount.current = next < 0.003 ? 0 : next;
    onPower(amount.current, hold.current, clock.elapsedTime, step);
  });
  return <group onPointerDown={onPointerDown} {...pointerCursor}>{children}</group>;
}

/** Wax: the figure sinks and spreads. The parent sets `melt.value` from 0 to 1. */
export function Melting({ children, melt }: { children: ReactNode; melt: THREE.IUniform<number> }) {
  const group = useRef<THREE.Group>(null);
  const patch = useCallback((shader: { vertexShader: string; uniforms: Record<string, THREE.IUniform> }) => {
    shader.uniforms.uMelt = melt;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uMelt;")
      .replace("#include <project_vertex>", `
        vec4 wax = modelMatrix * vec4(transformed, 1.0);
        float tall = clamp((wax.y + 1.55) / 3.1, 0.0, 1.0);
        wax.xz *= 1.0 + uMelt * (1.15 * (1.0 - tall) + 0.1 * sin(wax.y * 9.0));
        wax.x += uMelt * 0.12 * sin(tall * 5.0);
        wax.y = -1.55 + (wax.y + 1.55) * (1.0 - 0.72 * uMelt);
        vec4 mvPosition = viewMatrix * wax;
        gl_Position = projectionMatrix * mvPosition;`);
  }, [melt]);
  usePatched(group, "wax", patch);
  return <group ref={group}>{children}</group>;
}

/** Hides whatever is below the ground, so a figure can dig into it. */
export function AboveGround({ children, level }: { children: ReactNode; level: number }) {
  const group = useRef<THREE.Group>(null);
  const patch = useCallback((shader: { vertexShader: string; fragmentShader: string }) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vHeight;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvHeight = (modelMatrix * vec4(position, 1.0)).y;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vHeight;")
      .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>\nif (vHeight < ${level.toFixed(2)}) discard;`);
  }, [level]);
  usePatched(group, "ground", patch);
  return <group ref={group}>{children}</group>;
}
