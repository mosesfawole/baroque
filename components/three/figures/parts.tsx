"use client";

import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export type Point = [number, number, number];

export function Skin({ color, roughness = 0.5, metalness = 0 }: { color: string; roughness?: number; metalness?: number }) {
  return <meshPhysicalMaterial color={color} roughness={roughness} metalness={metalness} clearcoat={0.35} clearcoatRoughness={0.4} />;
}

/** A soft limb that follows the given points. */
export function Limb({ points, radius = 0.1, color, metalness }: { points: Point[]; radius?: number; color: string; metalness?: number }) {
  const geometry = useMemo(
    () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), 28, radius, 14),
    [points, radius],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <group>
      <mesh geometry={geometry}><Skin color={color} metalness={metalness} /></mesh>
      {[points[0], points[points.length - 1]].map((p, i) => (
        <mesh key={i} position={p}><sphereGeometry args={[radius, 16, 12]} /><Skin color={color} metalness={metalness} /></mesh>
      ))}
    </group>
  );
}

/** A turned shape: pairs of [radius, height] from bottom to top. */
export function Turned({ profile, color, depth = 0.72, roughness }: { profile: [number, number][]; color: string; depth?: number; roughness?: number }) {
  const geometry = useMemo(() => {
    const curve = new THREE.SplineCurve(profile.map((p) => new THREE.Vector2(...p)));
    return new THREE.LatheGeometry(curve.getPoints(40), 40);
  }, [profile]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} scale={[1, 1, depth]}><Skin color={color} roughness={roughness} /></mesh>;
}

/** One long faceted spike or blade, pointing up from its base. */
export function Spike({ position, rotation, length, width = 0.07, thick = 1, color, metalness = 0 }: {
  position: Point; rotation: Point; length: number; width?: number; thick?: number; color: string; metalness?: number;
}) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, length / 2, 0]} scale={[1, 1, thick]}>
        <coneGeometry args={[width, length, thick < 1 ? 4 : 14]} />
        <meshStandardMaterial color={color} metalness={metalness} roughness={0.28} flatShading={thick < 1} />
      </mesh>
    </group>
  );
}

/** Every agent wears a blank mask. Only the number says who they are. */
export function Mask({ number, color = "#f2ead6" }: { number: string; color?: string }) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const pen = canvas.getContext("2d")!;
    pen.fillStyle = "#a3201b";
    pen.font = "bold 112px Georgia, serif";
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.fillText(number, 64, 62);
    const result = new THREE.CanvasTexture(canvas);
    result.colorSpace = THREE.SRGBColorSpace;
    return result;
  }, [number]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <group>
      <mesh scale={[0.375, 0.445, 0.4]} rotation={[Math.PI / 2, 0, 0]}>
        <sphereGeometry args={[1, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.44]} />
        <meshPhysicalMaterial color={color} roughness={0.25} clearcoat={0.8} side={THREE.DoubleSide} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.14, 0.01, 0.392]} rotation={[0, side * 0.36, side * 0.2]} scale={[0.085, 0.022, 0.03]}>
          <sphereGeometry args={[1, 16, 10]} /><meshBasicMaterial color="#120f0d" />
        </mesh>
      ))}
      <mesh position={[0, 0.19, 0.415]} rotation={[-0.42, 0, 0]}>
        <planeGeometry args={[0.24, 0.24]} /><meshBasicMaterial map={texture} transparent />
      </mesh>
    </group>
  );
}

/** Belt and front buttons, so an outfit reads as clothes. */
export function Trim({ color, belt, width, depth = 0.74, buttons = [] }: { color: string; belt: number; width: number; depth?: number; buttons?: [number, number][] }) {
  return (
    <group>
      <mesh position={[0, belt, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[width, width * depth, width]}><torusGeometry args={[1, 0.12, 12, 40]} /><Skin color={color} roughness={0.3} /></mesh>
      {buttons.map(([y, z]) => <mesh key={y} position={[0, y, z]}><sphereGeometry args={[0.032, 14, 10]} /><Skin color={color} roughness={0.25} metalness={0.5} /></mesh>)}
    </group>
  );
}

/** Slow breathing, so the figure never looks frozen. */
export function Alive({ children, sway = 0.05 }: { children: ReactNode; sway?: number }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    const time = clock.elapsedTime;
    group.current.position.y = Math.sin(time * 1.5) * 0.02;
    group.current.rotation.y = Math.sin(time * 0.6) * sway * 3;
    group.current.rotation.z = Math.sin(time * 0.8) * sway * 0.3;
  });
  return <group ref={group}>{children}</group>;
}
