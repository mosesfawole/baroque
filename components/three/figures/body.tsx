"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { spherePoints } from "../pieces/shared";
import { Limb, Mask, Skin, Trim, Turned, type Point } from "./parts";

export type Hair = "curls" | "crop" | "bob" | "long" | "swept" | "puffs" | "none";

export interface Look {
  skin: string;
  top: string;
  trousers?: string;
  shoes?: string;
  belt?: string;
  buttons?: boolean;
  /** Turned body outline, bottom to top. */
  outline?: [number, number][];
  beltAt?: number;
  beltWidth?: number;
  arms?: Point[][];
  sleeves?: string;
  armWidth?: number;
  legs?: Point[][];
  legWidth?: number;
  headAt?: Point;
  headSize?: number;
  hair?: Hair;
  hairColor?: string;
  mask?: string;
  maskColor?: string;
  mood?: "smile" | "calm" | "stern" | "shout";
}

export const SLIM: [number, number][] = [[0.28, -0.45], [0.31, -0.25], [0.29, 0.1], [0.37, 0.42], [0.26, 0.6], [0.13, 0.69]];
export const BROAD: [number, number][] = [[0.38, -0.5], [0.43, -0.2], [0.52, 0.15], [0.62, 0.45], [0.4, 0.66], [0.17, 0.73]];
export const ROUND: [number, number][] = [[0.38, -0.6], [0.6, -0.35], [0.66, 0], [0.56, 0.35], [0.34, 0.58], [0.15, 0.67]];
export const DRESS: [number, number][] = [[0.58, -1.1], [0.42, -0.7], [0.29, -0.35], [0.21, 0], [0.31, 0.36], [0.25, 0.57], [0.11, 0.69]];

const ARMS: Point[][] = [
  [[-0.34, 0.45, 0], [-0.58, 0.16, 0.04], [-0.5, -0.16, 0.24]],
  [[0.34, 0.45, 0], [0.58, 0.16, 0.04], [0.5, -0.16, 0.24]],
];
const LEGS: Point[][] = [-1, 1].map((s) => [[s * 0.15, -0.42, 0], [s * 0.22, -0.95, 0.05], [s * 0.24, -1.42, 0]]);

function HairCap({ kind, color }: { kind: Hair; color: string }) {
  const curls = useMemo(() => spherePoints(70).filter((d) => (d.y > 0.12 && d.z < 0.62) || (d.z < -0.2 && d.y > -0.4)), []);
  if (kind === "none") return null;
  if (kind === "curls") {
    return <>{curls.map((d, i) => (
      <mesh key={i} position={[d.x * 0.33, d.y * 0.37 + 0.03, d.z * 0.34 - 0.02]} scale={0.12 + (i % 3) * 0.02}>
        <icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color={color} roughness={0.8} flatShading />
      </mesh>
    ))}</>;
  }
  const strand = <meshStandardMaterial color={color} roughness={0.55} side={THREE.DoubleSide} />;
  return (
    <>
      <mesh scale={[0.39, 0.45, 0.41]} rotation={[-0.5, 0, 0]}><sphereGeometry args={[1, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.5]} />{strand}</mesh>
      {kind === "bob" || kind === "long" ? (
        <mesh scale={[0.42, 0.47, 0.43]}><sphereGeometry args={[1, 36, 20, Math.PI / 2 + 0.85, Math.PI * 2 - 1.7, Math.PI * 0.15, Math.PI * 0.6]} />{strand}</mesh>
      ) : null}
      {kind === "long" ? (
        <mesh position={[0, -0.5, -0.03]} scale={[1, 1, 0.9]}><cylinderGeometry args={[0.37, 0.44, 0.85, 36, 6, true, 1.35, Math.PI * 2 - 2.7]} />{strand}</mesh>
      ) : null}
      {kind === "swept" ? [-0.2, -0.08, 0.05, 0.17].map((x, i) => (
        <mesh key={x} position={[x, 0.33 - i * 0.02, 0.26]} rotation={[1.1, 0, -0.9]} scale={[0.09, 0.24, 0.09]}><coneGeometry args={[1, 1.6, 12]} />{strand}</mesh>
      )) : null}
      {kind === "puffs" ? [-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.34, 0.33, -0.08]} scale={0.2}><icosahedronGeometry args={[1, 2]} /><meshStandardMaterial color={color} roughness={0.9} flatShading /></mesh>
      )) : null}
    </>
  );
}

function Face({ mood }: { mood: NonNullable<Look["mood"]> }) {
  const dark = <meshBasicMaterial color="#1b1310" />;
  return (
    <>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 0.13, 0.02, 0.343]} scale={[0.036, mood === "calm" ? 0.03 : 0.055, 0.02]}><sphereGeometry args={[1, 16, 12]} />{dark}</mesh>
          <mesh position={[s * 0.13, 0.12, 0.34]} rotation={[-0.2, 0, mood === "stern" ? s * 0.35 : s * -0.12]} scale={[0.065, 0.012, 0.015]}><sphereGeometry args={[1, 12, 8]} />{dark}</mesh>
        </group>
      ))}
      {mood === "shout" ? (
        <mesh position={[0, -0.14, 0.33]} scale={[0.08, 0.075, 0.03]}><sphereGeometry args={[1, 20, 14]} /><meshBasicMaterial color="#6b1f1a" /></mesh>
      ) : mood === "stern" ? (
        <mesh position={[0, -0.15, 0.335]} scale={[0.08, 0.012, 0.02]}><sphereGeometry args={[1, 14, 8]} />{dark}</mesh>
      ) : (
        <mesh position={[0, mood === "calm" ? -0.09 : -0.07, 0.352]} rotation={[0.3, 0, Math.PI]} scale={mood === "calm" ? [0.6, 0.45, 1] : [1, 0.85, 1]}>
          <torusGeometry args={[0.12, 0.018, 10, 24, Math.PI]} /><meshBasicMaterial color="#6b1f1a" />
        </mesh>
      )}
    </>
  );
}

export function Head({ look }: { look: Look }) {
  return (
    <group position={look.headAt ?? [0, 1.05, 0.02]} scale={look.headSize ?? 1}>
      <mesh scale={[0.35, 0.41, 0.36]}><sphereGeometry args={[1, 36, 28]} /><Skin color={look.skin} /></mesh>
      <HairCap kind={look.hair ?? "none"} color={look.hairColor ?? "#2a1d18"} />
      {look.mask ? <Mask number={look.mask} color={look.maskColor} /> : <Face mood={look.mood ?? "smile"} />}
    </group>
  );
}

/** A whole person from a short description. `legs={[]}` or `arms={[]}` leaves those out. */
export function Body({ look }: { look: Look }) {
  const arms = look.arms ?? ARMS;
  const legs = look.legs ?? LEGS;
  const armWidth = look.armWidth ?? 0.095;
  const legWidth = look.legWidth ?? 0.135;
  const depth = look.outline === ROUND ? 0.9 : 0.72;
  const front = (y: number) => {
    const outline = look.outline ?? SLIM;
    const next = outline.findIndex(([, h]) => h >= y);
    const [r1, y1] = outline[Math.max(0, next - 1)];
    const [r2, y2] = outline[next];
    return THREE.MathUtils.lerp(r1, r2, (y - y1) / (y2 - y1 || 1)) * depth + 0.015;
  };
  return (
    <group>
      <Turned profile={look.outline ?? SLIM} color={look.top} depth={depth} />
      {look.belt ? <Trim color={look.belt} belt={look.beltAt ?? -0.36} width={look.beltWidth ?? 0.31} depth={look.outline === ROUND ? 0.92 : 0.74} buttons={look.buttons ? [0, 0.18, 0.36].map((y) => [y, front(y)] as [number, number]) : []} /> : null}
      {arms.map((points, i) => (
        <group key={i}>
          <Limb points={points} radius={armWidth} color={look.sleeves ?? look.top} />
          <mesh position={points[points.length - 1]} scale={armWidth * 1.25}><sphereGeometry args={[1, 20, 16]} /><Skin color={look.skin} /></mesh>
        </group>
      ))}
      {legs.map((points, i) => {
        const [x, , z] = points[points.length - 1];
        return (
          <group key={i}>
            <Limb points={points} radius={legWidth} color={look.trousers ?? "#2b2f38"} />
            <mesh position={[x, -1.5, z + 0.08]} scale={[legWidth * 1.05, 0.1, 0.24]}><sphereGeometry args={[1, 20, 14]} /><Skin color={look.shoes ?? "#17181a"} roughness={0.3} /></mesh>
          </group>
        );
      })}
      <Head look={look} />
    </group>
  );
}
