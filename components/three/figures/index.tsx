"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { seeded, spherePoints } from "../pieces/shared";
import { Alive, Limb, Mask, Skin, Spike, Trim, Turned, type Point } from "./parts";
import { Bursting, Crumbling, Stretchy } from "./powers";

/* Original figures. They show each character's role and power, not their official design. */

const SAND_ARM: Point[] = [[0.4, 0.5, 0], [0.72, 0.42, 0.1], [0.9, 0.62, 0.2]];
const REST_ARM: Point[] = [[-0.4, 0.5, 0], [-0.62, 0.2, 0.05], [-0.48, -0.12, 0.26]];
const ROBE: [number, number][] = [[0.3, -0.5], [0.33, -0.2], [0.36, 0.15], [0.47, 0.45], [0.32, 0.64], [0.13, 0.7]];
const COLLAR: [number, number][] = [[0.18, 0.6], [0.3, 0.68], [0.35, 0.84]];

/** Sand: a masked man who is a whirlwind from the waist down. */
export function SandFigure() {
  const points = useRef<THREE.Points>(null);
  const crumble = useRef(0);
  const { geometry, grains } = useMemo(() => {
    const random = seeded(23);
    const list = Array.from({ length: 3000 }, (_, i) => ({
      arm: i % 5 === 0, body: [(random() - 0.5) * 1.1, 0.75 + (random() - 0.5) * 1.7, (random() - 0.5) * 0.7], along: random(), angle: random() * Math.PI * 2, spread: 0.5 + random() * 0.6, speed: 0.7 + random() * 0.6,
    }));
    const buffer = new THREE.BufferGeometry();
    buffer.setAttribute("position", new THREE.BufferAttribute(new Float32Array(list.length * 3), 3));
    const colors = new Float32Array(list.length * 3);
    const tones = ["#f3d991", "#cfa649", "#a47a34"].map((tone) => new THREE.Color(tone));
    list.forEach((_, i) => tones[i % 3].toArray(colors, i * 3));
    buffer.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return { geometry: buffer, grains: list };
  }, []);
  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    const place = points.current?.geometry.getAttribute("position");
    if (!place) return;
    grains.forEach((grain, i) => {
      const t = (grain.along + time * 0.09 * grain.speed) % 1;
      const angle = grain.angle + time * grain.speed * 2.4;
      if (grain.arm) {
        const r = (0.09 + t * 0.26) * grain.spread;
        place.setXYZ(i, 0.88 + t * 0.4 + Math.cos(angle) * r, 0.6 + t * 0.85, 0.2 + Math.sin(angle) * r);
      } else {
        const r = (0.36 - 0.2 * Math.sin(t * Math.PI) + (1 - t) ** 3 * 0.65) * (0.7 + grain.spread * 0.4);
        place.setXYZ(i, Math.cos(angle) * r, -1.5 + t * 1.15, Math.sin(angle) * r);
      }
    });
    const loose = crumble.current;
    if (loose > 0) {
      // While he crumbles, the sand drifts through the space his body filled.
      grains.forEach((grain, i) => {
        const [x, y, z] = grain.body;
        const swirl = time * grain.speed * 1.6 + grain.angle;
        const pull = Math.min(1, loose * 1.3) * (i % 3 ? 1 : 0.25);
        place.setXYZ(
          i,
          THREE.MathUtils.lerp(place.getX(i), x + Math.cos(swirl) * 0.22, pull),
          THREE.MathUtils.lerp(place.getY(i), y + Math.sin(swirl * 0.7) * 0.12, pull),
          THREE.MathUtils.lerp(place.getZ(i), z + Math.sin(swirl) * 0.22, pull),
        );
      });
    }
    place.needsUpdate = true;
  });
  return (
    <group>
      <points ref={points} geometry={geometry} frustumCulled={false}>
        <pointsMaterial vertexColors size={0.05} sizeAttenuation />
      </points>
      <Crumbling onCrumble={(amount) => { crumble.current = amount; }}>
<Alive>
        <Turned profile={ROBE} color="#23394a" />
        <Turned profile={COLLAR} color="#c9973c" depth={0.9} />
        <Trim color="#d9ab4b" belt={-0.3} width={0.33} buttons={[[-0.05, 0.255], [0.15, 0.275], [0.35, 0.325]]} />
        <Limb points={REST_ARM} radius={0.115} color="#23394a" />
        <mesh position={[-0.46, -0.15, 0.3]}><sphereGeometry args={[0.105, 20, 16]} /><Skin color="#b98256" /></mesh>
        <Limb points={SAND_ARM} radius={0.115} color="#23394a" />
        <group position={[0, 1.08, 0]}>
          <mesh scale={[0.35, 0.42, 0.37]}><sphereGeometry args={[1, 36, 28]} /><Skin color="#2b211c" /></mesh>
          <Mask number="0" />
        </group>
      </Alive>
</Crumbling>
    </group>
  );
}

const VEST: [number, number][] = [[0.3, -0.42], [0.34, -0.15], [0.45, 0.2], [0.58, 0.48], [0.38, 0.66], [0.17, 0.72]];
const BLADE_ARMS: Point[][] = [-1, 1].map((s) => [[s * 0.52, 0.48, 0], [s * 0.82, 0.24, 0.06], [s * 0.78, -0.02, 0.32]]);
const WIDE_LEGS: Point[][] = [-1, 1].map((s) => [[s * 0.18, -0.4, 0], [s * 0.34, -0.9, 0.06], [s * 0.36, -1.42, 0]]);

function Shoes({ x, z = 0.08, color }: { x: number; z?: number; color: string }) {
  return <>{[-1, 1].map((s) => (
    <mesh key={s} position={[s * x, -1.5, z]} scale={[0.15, 0.1, 0.25]}><sphereGeometry args={[1, 20, 14]} /><Skin color={color} roughness={0.3} /></mesh>
  ))}</>;
}

/** Steel: a broad fighter whose forearms and shoulders open into blades. */
export function BladeFigure() {
  const blades = useRef<(THREE.Group | null)[]>([]);
  const power = useRef(0);
  useFrame(({ clock }) => {
    const open = 0.82 + 0.18 * Math.sin(clock.elapsedTime * 1.8) + power.current * 0.55;
    blades.current.forEach((group) => group?.scale.setScalar(open));
  });
  return (
    <Bursting kind="blade" color="#e8eef2" onPower={(amount) => { power.current = amount; }}>
<Alive>
      <Turned profile={VEST} color="#343a42" />
      <Trim color="#c4ccd2" belt={-0.34} width={0.31} buttons={[[0, 0.3], [0.22, 0.345], [0.44, 0.425]]} />
      {BLADE_ARMS.map((points, i) => <Limb key={i} points={points} radius={0.15} color="#8d989f" metalness={0.5} />)}
      {WIDE_LEGS.map((points, i) => <Limb key={i} points={points} radius={0.16} color="#8c2f28" />)}
      <Shoes x={0.36} color="#17181a" />
      {[-1, 1].map((s, i) => (
        <group key={s} ref={(node) => { blades.current[i] = node; }} position={[s * 0.78, 0, 0.32]}>
          {[-0.5, -0.17, 0.17, 0.5].map((fan) => (
            <Spike key={fan} position={[0, 0, 0]} rotation={[1.0, 0, -s * 0.5 + fan]} length={0.95} width={0.13} thick={0.25} color="#e8eef2" metalness={0.45} />
          ))}
        </group>
      ))}
      {[-1, 1].map((s, i) => (
        <group key={s} ref={(node) => { blades.current[i + 2] = node; }} position={[s * 0.5, 0.52, -0.08]}>
          {[0.25, 0.65, 1.05].map((fan) => (
            <Spike key={fan} position={[0, 0, 0]} rotation={[-0.2, 0, -s * fan]} length={0.8} width={0.12} thick={0.25} color="#dfe7ec" metalness={0.45} />
          ))}
        </group>
      ))}
      <group position={[0, 1.06, 0.02]}>
        <mesh scale={[0.35, 0.41, 0.36]}><sphereGeometry args={[1, 36, 28]} /><Skin color="#7a5038" /></mesh>
        <Mask number="1" color="#d9dee2" />
      </group>
    </Alive>
</Bursting>
  );
}

const GOWN: [number, number][] = [[0.62, -1.55], [0.42, -1.2], [0.26, -0.7], [0.3, -0.38], [0.2, 0.02], [0.31, 0.38], [0.26, 0.58], [0.1, 0.7]];
const THORN_ARMS: Point[][] = [
  [[-0.27, 0.5, 0], [-0.62, 0.32, 0.05], [-0.8, 0.72, 0.2]],
  [[0.27, 0.5, 0], [0.56, 0.14, 0.02], [0.4, -0.2, 0.22]],
];

/** Spikes: a tall woman whose hair, hem and fingers turn to thorns. */
export function ThornFigure() {
  const crown = useRef<THREE.Group>(null);
  const power = useRef(0);
  useFrame(({ clock }) => crown.current?.scale.setScalar(0.92 + 0.12 * Math.sin(clock.elapsedTime * 1.7) + power.current * 0.45));
  const { hair, hem } = useMemo(() => {
    const turn = (d: THREE.Vector3): Point => {
      const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d));
      return [e.x, e.y, e.z];
    };
    return {
      hair: spherePoints(110).filter((d) => d.z < 0.3 && d.y > -0.45).map((d) => ({ at: [d.x * 0.3, d.y * 0.36, d.z * 0.32] as Point, turn: turn(d), size: 0.36 + Math.max(0, d.y) * 0.3 })),
      hem: Array.from({ length: 18 }, (_, i) => {
        const a = (i / 18) * Math.PI * 2;
        const d = new THREE.Vector3(Math.cos(a), 0.15, Math.sin(a)).normalize();
        return { at: [Math.cos(a) * 0.46, -1.3 + (i % 2) * 0.16, Math.sin(a) * 0.33] as Point, turn: turn(d) };
      }),
    };
  }, []);
  return (
    <Bursting kind="thorn" color="#d9a4ee" onPower={(amount) => { power.current = amount; }}>
<Alive>
      <Turned profile={GOWN} color="#54246f" />
      <Trim color="#d9a4ee" belt={0.02} width={0.2} />
      {hem.map((h, i) => <Spike key={i} position={h.at} rotation={h.turn} length={0.3} width={0.045} color="#c58ae0" />)}
      {THORN_ARMS.map((points, i) => <Limb key={i} points={points} radius={0.075} color="#c98f6d" />)}
      {[-0.45, -0.15, 0.15, 0.45].map((fan) => (
        <group key={fan}>
          <Spike position={[-0.8, 0.74, 0.2]} rotation={[0.25, 0, 0.25 + fan]} length={0.6} width={0.04} color="#d9a4ee" />
          <Spike position={[0.4, -0.22, 0.22]} rotation={[0.35, 0, Math.PI + 0.2 + fan]} length={0.5} width={0.04} color="#d9a4ee" />
        </group>
      ))}
      <group position={[0, 1.04, 0]}>
        <mesh scale={[0.33, 0.4, 0.35]}><sphereGeometry args={[1, 36, 28]} /><Skin color="#3a1650" /></mesh>
        <group ref={crown}>{hair.map((h, i) => <Spike key={i} position={h.at} rotation={h.turn} length={h.size} width={0.055} color="#8d46b4" />)}</group>
        <Mask number="✦" />
      </group>
    </Alive>
</Bursting>
  );
}

const HOODIE: [number, number][] = [[0.29, -0.42], [0.33, -0.3], [0.31, 0.1], [0.38, 0.42], [0.27, 0.6], [0.14, 0.68]];
const STRIDE: Point[][] = [
  [[-0.15, -0.4, 0], [-0.36, -0.82, 0.2], [-0.42, -1.42, 0.06]],
  [[0.15, -0.4, 0], [0.32, -0.9, 0], [0.42, -1.42, -0.1]],
];
const BACK_ARM: Point[] = [[0.33, 0.42, 0], [0.66, 0.24, -0.1], [0.58, 0.58, 0.12]];

/** Rubber: a grinning young captain with one arm stretched across the scene. */
export function RubberFigure() {
  const arm = useRef<THREE.Mesh>(null);
  const fist = useRef<THREE.Group>(null);
  const stretching = useRef(false);
  const punchTime = useRef(0);
  useFrame((_, delta) => {
    // The punch waits while someone is pulling him.
    if (!stretching.current) punchTime.current += Math.min(delta, 0.05);
    const t = (punchTime.current * 0.45) % 1;
    // Wind up, shoot out, wobble, come back.
    const reach = 0.55 + 1.0 * (t < 0.3 ? 0 : Math.min(1, (t - 0.3) * 9) * (t < 0.75 ? 1 : 1 - (t - 0.75) / 0.25)) + (t > 0.41 && t < 0.75 ? Math.sin(t * 90) * 0.04 : 0);
    if (arm.current) {
      arm.current.scale.set(1 / Math.sqrt(0.6 + reach * 0.6), reach, 1 / Math.sqrt(0.6 + reach * 0.6));
      arm.current.position.y = reach / 2;
    }
    if (fist.current) {
      fist.current.position.y = reach;
      fist.current.scale.setScalar(0.85 + reach * 0.28);
    }
  });
  const hair = useMemo(() => spherePoints(70).filter((d) => d.y > 0.12 && d.z < 0.62 || d.z < -0.2 && d.y > -0.4), []);
  return (
    <group position={[0.35, 0, 0]}>
      <Stretchy onStretch={(on) => { stretching.current = on; }}>
<Alive sway={0.03}>
        <Turned profile={HOODIE} color="#f0b429" />
        <Trim color="#b9402c" belt={-0.36} width={0.31} />
        {STRIDE.map((points, i) => <Limb key={i} points={points} radius={0.14} color="#1f5f6b" />)}
        <Shoes x={0.42} color="#f3efe4" />
        <Limb points={BACK_ARM} radius={0.09} color="#d99a6c" />
        <mesh position={[0.58, 0.62, 0.14]}><sphereGeometry args={[0.14, 20, 16]} /><Skin color="#d99a6c" /></mesh>
        <group position={[-0.32, 0.44, 0.04]} rotation={[0.35, 0, 1.4]}>
          <mesh ref={arm}><cylinderGeometry args={[0.085, 0.1, 1, 20, 30]} /><Skin color="#d99a6c" /></mesh>
          <group ref={fist}>
            <mesh scale={[0.2, 0.17, 0.18]}><sphereGeometry args={[1, 24, 18]} /><Skin color="#d99a6c" /></mesh>
            {[-0.12, -0.04, 0.04, 0.12].map((x) => <mesh key={x} position={[x, 0.13, 0.03]}><sphereGeometry args={[0.055, 14, 10]} /><Skin color="#d99a6c" /></mesh>)}
          </group>
        </group>
        <group position={[0, 1.02, 0.02]} rotation={[0, -0.25, 0.06]}>
          <mesh scale={[0.38, 0.4, 0.37]}><sphereGeometry args={[1, 36, 28]} /><Skin color="#d99a6c" /></mesh>
          {hair.map((d, i) => (
            <mesh key={i} position={[d.x * 0.34, d.y * 0.36 + 0.03, d.z * 0.34 - 0.02]} scale={0.12 + (i % 3) * 0.02}><icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color="#5b2c1d" roughness={0.8} flatShading /></mesh>
          ))}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.13, 0.02, 0.355]} scale={[0.036, 0.055, 0.02]}><sphereGeometry args={[1, 16, 12]} /><meshBasicMaterial color="#1b1310" /></mesh>
          ))}
          <mesh position={[0, -0.08, 0.365]} rotation={[0.3, 0, Math.PI]} scale={[1, 0.85, 1]}><torusGeometry args={[0.13, 0.022, 10, 24, Math.PI]} /><meshBasicMaterial color="#6b1f1a" /></mesh>
        </group>
      </Alive>
</Stretchy>
    </group>
  );
}
