import * as THREE from "three";

/** Small repeatable random generator, so every visit shows the same piece. */
export function seeded(seed: number) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return value / 2147483647;
  };
}

/** Evenly spread points on a unit sphere. */
export function spherePoints(count: number) {
  const golden = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: count }, (_, i) => {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    return new THREE.Vector3(Math.cos(golden * i) * r, y, Math.sin(golden * i) * r);
  });
}

export const UP = new THREE.Vector3(0, 1, 0);

/** 0 to 1 and back again, smoothly. */
export const pulse = (time: number, speed = 1, offset = 0) =>
  0.5 + 0.5 * Math.sin(time * speed + offset);
