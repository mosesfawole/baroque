"use client";

import * as THREE from "three";
import { Skin } from "./parts";

export const UP = new THREE.Vector3(0, 1, 0);
export const OUT = new THREE.Vector3(0, 0, 1);

/** Sets one opacity on every see-through material in a group. */
export function fade(group: THREE.Object3D | null, opacity: number) {
  group?.traverse((node) => {
    const material = (node as THREE.Mesh).material as THREE.Material | undefined;
    if (material) material.opacity = opacity;
  });
}

export function Glow({ color, opacity = 1 }: { color: string; opacity?: number }) {
  return <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} blending={THREE.AdditiveBlending} />;
}

export function Ball() {
  return (
    <>
      <mesh><sphereGeometry args={[0.13, 24, 18]} /><Skin color="#f7f2e6" /></mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.1, 0, 0]} rotation={[0, s * Math.PI / 2, 0]}><torusGeometry args={[0.09, 0.009, 8, 28]} /><meshBasicMaterial color="#b3261e" /></mesh>
      ))}
    </>
  );
}

export function Gear({ teeth = 10, radius = 0.17, color = "#f2c14b" }: { teeth?: number; radius?: number; color?: string }) {
  return (
    <>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[radius, radius, 0.07, 28]} /><meshStandardMaterial color={color} metalness={0.5} roughness={0.3} /></mesh>
      {Array.from({ length: teeth }, (_, i) => {
        const a = (i / teeth) * Math.PI * 2;
        return <mesh key={i} position={[Math.cos(a) * radius, Math.sin(a) * radius, 0]} rotation={[0, 0, a]}><boxGeometry args={[0.08, 0.05, 0.07]} /><meshStandardMaterial color={color} metalness={0.5} roughness={0.3} /></mesh>;
      })}
      <mesh position={[0, 0, 0.04]}><sphereGeometry args={[radius * 0.35, 18, 12]} /><meshBasicMaterial color="#fff3c4" /></mesh>
    </>
  );
}

/** Three nested fireballs. The parent scales and fades the group. */
export function Fireball() {
  return <>{([["#ff5a1f", 1, 0.55], ["#ffab2e", 0.72, 0.7], ["#fff2b8", 0.42, 0.95]] as const).map(([color, size, opacity]) => (
    <mesh key={color} scale={size}><icosahedronGeometry args={[0.6, 3]} /><Glow color={color} opacity={opacity} /></mesh>
  ))}</>;
}
