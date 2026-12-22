"use client";

import { useRef } from "react";
import * as THREE from "three";
import { Body } from "./body";
import { Gear, Glow, OUT, UP, fade } from "./effects";
import { looks } from "./looks";
import { Alive, Limb, Skin, type Point } from "./parts";
import { Touchable } from "./powers";

const CUTS = Array.from({ length: 9 }, (_, i) => i);

function Sword({ position, rotation }: { position: Point; rotation: Point }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.62, 0]} scale={[1, 1, 0.35]}><boxGeometry args={[0.07, 1.05, 0.05]} /><meshStandardMaterial color="#e8eef2" metalness={0.5} roughness={0.22} /></mesh>
      <mesh position={[0, 1.2, 0]} rotation={[0, Math.PI / 4, 0]} scale={[0.7, 1, 0.3]}><coneGeometry args={[0.05, 0.14, 4]} /><meshStandardMaterial color="#e8eef2" metalness={0.5} roughness={0.22} /></mesh>
      <mesh position={[0, 0.09, 0]}><boxGeometry args={[0.2, 0.04, 0.09]} /><Skin color="#d8b45a" metalness={0.4} /></mesh>
      <mesh position={[0, -0.06, 0]}><cylinderGeometry args={[0.035, 0.035, 0.28, 14]} /><Skin color="#7a2222" /></mesh>
    </group>
  );
}

/** Swords: cuts follow the line you swipe. */
export function SwordFigure() {
  const cuts = useRef<(THREE.Group | null)[]>([]);
  const life = useRef(CUTS.map(() => 0));
  const last = useRef({ at: new THREE.Vector3(), held: false, next: 0, when: 0 });
  const body = useRef<THREE.Group>(null);
  return (
    <>
      <Touchable at={[0, 0.3, 0.4]} onPower={(amount, hold, time, step) => {
        const l = last.current;
        const moved = hold.now.distanceTo(l.at);
        const begins = hold.held && !l.held;
        if (begins || (hold.held && (moved > 0.28 || time - l.when > 0.4))) {
          const cut = cuts.current[l.next];
          const angle = !begins && moved > 0.05 ? Math.atan2(hold.now.y - l.at.y, hold.now.x - l.at.x) : l.next * 2.1 + 0.6;
          if (cut) {
            cut.position.copy(hold.now).setZ(hold.now.z + 0.3);
            cut.rotation.set(0, 0, angle);
          }
          life.current[l.next] = 1;
          l.next = (l.next + 1) % life.current.length;
          l.at.copy(hold.now);
          l.when = time;
        }
        l.held = hold.held;
        cuts.current.forEach((cut, i) => {
          life.current[i] = Math.max(0, life.current[i] - step * 1.9);
          if (!cut) return;
          cut.visible = life.current[i] > 0;
          cut.scale.setScalar(1.25 - life.current[i] * 0.45);
          fade(cut, life.current[i]);
        });
        if (body.current) body.current.rotation.y = Math.sin(time * 9) * 0.25 * amount;
      }}>
        <group ref={body}>
          <Alive sway={0.03}>
            <Body look={looks.swords} />
            <Sword position={[-0.62, -0.02, 0.46]} rotation={[0.35, 0, 0.75]} />
            <Sword position={[0.62, -0.02, 0.46]} rotation={[0.35, 0, -0.75]} />
            <Sword position={[0.42, -0.42, -0.36]} rotation={[0, 0, 0.7]} />
          </Alive>
        </group>
      </Touchable>
      {CUTS.map((i) => (
        <group key={i} visible={false} ref={(node) => { cuts.current[i] = node; }}>
          {/* The arc is centred on the swipe and bows along it. */}
          <group position={[0, -0.55, 0]}>
            <mesh rotation={[0, 0, Math.PI / 2 - 1]} scale={[1.2, 1, 0.3]}><torusGeometry args={[0.6, 0.045, 8, 40, 2]} /><Glow color="#5dffb0" /></mesh>
            <mesh rotation={[0, 0, Math.PI / 2 - 0.8]} scale={[1.2, 1, 0.3]}><torusGeometry args={[0.6, 0.018, 8, 40, 1.6]} /><Glow color="#ffffff" /></mesh>
          </group>
        </group>
      ))}
    </>
  );
}

const CLOUD: [number, number, number, number][] = [[-0.55, 0, 0, 0.27], [-0.22, 0.1, 0.05, 0.34], [0.16, 0.12, 0, 0.36], [0.5, 0.02, 0.02, 0.29], [0, -0.06, 0.14, 0.3]];

/** Weather: lightning strikes the spot you touch. */
export function StormFigure() {
  const bolt = useRef<(THREE.Mesh | null)[]>([]);
  const cloud = useRef<THREE.Group>(null);
  const light = useRef<THREE.PointLight>(null);
  const when = useRef(0);
  return (
    <>
      <Touchable at={[-0.1, 0.4, 0.4]} attack={14} onPower={(amount, hold, time) => {
        if (cloud.current) {
          cloud.current.scale.setScalar(0.82 + amount * 0.22);
          cloud.current.position.x = Math.sin(time * 0.7) * 0.08;
        }
        const flash = amount > 0.1 && Math.sin(time * 31) > -0.55;
        if (light.current) {
          light.current.intensity = flash ? 14 * amount : 0;
          light.current.position.copy(hold.now).setZ(hold.now.z + 0.7);
        }
        if (amount > 0.1 && time - when.current > 0.07) {
          when.current = time;
          const from = new THREE.Vector3(0.05, 1.5, 0.25);
          const to = hold.now.clone().setZ(hold.now.z + 0.08);
          const count = bolt.current.length;
          let a = from;
          bolt.current.forEach((piece, i) => {
            const b = from.clone().lerp(to, (i + 1) / count);
            if (i < count - 1) b.add(new THREE.Vector3((Math.random() - 0.5) * 0.34, (Math.random() - 0.5) * 0.1, (Math.random() - 0.5) * 0.15));
            const line = b.clone().sub(a);
            if (piece) {
              piece.position.copy(a).addScaledVector(line, 0.5);
              piece.scale.set(1, line.length() + 0.02, 1);
              piece.quaternion.setFromUnitVectors(UP, line.normalize());
            }
            a = b;
          });
        }
        bolt.current.forEach((piece) => { if (piece) piece.visible = flash; });
      }}>
        <group scale={0.9} position={[0, -0.14, 0]}>
          <Alive>
            <Body look={looks.weather} />
            <mesh position={[0.62, 0.55, 0.32]} rotation={[0.1, 0, -0.12]}><cylinderGeometry args={[0.035, 0.035, 1.5, 16]} /><Skin color="#f6c445" metalness={0.3} /></mesh>
            {[-0.18, 1.3].map((y) => <mesh key={y} position={[0.62 + (y - 0.55) * 0.12, y, 0.32 + (y - 0.55) * 0.1]}><sphereGeometry args={[0.07, 18, 14]} /><Skin color="#69c6e8" /></mesh>)}
          </Alive>
        </group>
      </Touchable>
      <group ref={cloud} position={[0, 1.68, 0]}>
        {CLOUD.map(([x, y, z, r], i) => <mesh key={i} position={[x, y, z]} scale={r}><sphereGeometry args={[1, 26, 20]} /><meshStandardMaterial color={i % 2 ? "#aab6c6" : "#8694a8"} roughness={0.95} /></mesh>)}
      </group>
      {Array.from({ length: 9 }, (_, i) => <mesh key={i} visible={false} ref={(node) => { bolt.current[i] = node; }}><cylinderGeometry args={[0.028, 0.028, 1, 8]} /><meshBasicMaterial color="#fff4a8" /></mesh>)}
      <pointLight ref={light} intensity={0} color="#fff0a0" distance={5} />
    </>
  );
}

function Sprout({ bend, tall = 0.8 }: { bend: number; tall?: number }) {
  const stem: Point[] = [[0, 0, 0], [bend * 0.12, tall * 0.45, 0.02], [bend * 0.4, tall, 0.06]];
  return (
    <>
      <Limb points={stem} radius={0.032} color="#4f8f3a" />
      {[0.35, 0.6, 0.85].map((t, i) => (
        <mesh key={t} position={[bend * 0.36 * t * t + (i % 2 ? 0.1 : -0.1), tall * t, 0.05]} rotation={[0.2, 0, i % 2 ? -0.7 : 0.7]} scale={[0.07, 0.17, 0.025]}><sphereGeometry args={[1, 16, 12]} /><Skin color={i % 2 ? "#6fb64a" : "#89cc5a"} /></mesh>
      ))}
      <mesh position={stem[2]} scale={0.11}><icosahedronGeometry args={[1, 2]} /><Skin color="#e5533d" /></mesh>
    </>
  );
}

/** Seeds: plants shoot up where you touch, and around his feet. */
export function SeedFigure() {
  const plants = useRef<(THREE.Group | null)[]>([]);
  const patch = useRef<THREE.Group>(null);
  const ground: [number, number, number][] = [[-0.85, 0.2, 1.1], [-0.52, 0.5, -0.6], [0.55, 0.5, 0.7], [0.9, 0.1, -1]];
  return (
    <>
      <Touchable attack={5} release={4} onPower={(amount, hold, time) => {
        if (patch.current) {
          patch.current.position.copy(hold.start).addScaledVector(hold.normal, -0.04);
          patch.current.quaternion.setFromUnitVectors(UP, hold.normal.clone().lerp(UP, 0.35).normalize());
        }
        plants.current.forEach((plant, i) => {
          if (!plant) return;
          const grow = Math.max(0, Math.min(1, amount * 1.7 - (i % 4) * 0.18));
          plant.visible = grow > 0.01;
          plant.scale.setScalar(Math.max(0.001, grow * (1 + Math.sin(grow * Math.PI) * 0.25)));
          plant.rotation.z = Math.sin(time * 3 + i) * 0.08;
        });
      }}>
        <Alive>
          <Body look={looks.gardener} />
          <mesh position={[0, 0.02, 0.235]} scale={[0.2, 0.24, 0.03]}><boxGeometry args={[1, 1, 1]} /><Skin color="#5b7a3a" /></mesh>
          <group position={[0.5, -0.12, 0.3]} rotation={[0.2, 0, -0.2]}>
            <Limb points={[[0, -0.05, 0], [0, 0.12, 0], [0, 0.18, 0]]} radius={0.035} color="#7a4e2a" />
            {[-1, 1].map((s) => <Limb key={s} points={[[0, 0.18, 0], [s * 0.11, 0.26, 0], [s * 0.13, 0.42, 0]]} radius={0.03} color="#7a4e2a" />)}
            <Limb points={[[-0.13, 0.4, 0], [0, 0.34, 0.1], [0.13, 0.4, 0]]} radius={0.012} color="#d8c9a8" />
          </group>
        </Alive>
      </Touchable>
      {ground.map(([x, z, bend], i) => <group key={i} position={[x, -1.55, z]}><group visible={false} ref={(node) => { plants.current[i] = node; }}><Sprout bend={bend} tall={1.1 + (i % 2) * 0.4} /></group></group>)}
      <group ref={patch}>{[-0.9, 0, 0.9].map((bend, i) => <group key={bend} rotation={[0, i * 0.7, -bend * 0.45]}><group visible={false} ref={(node) => { plants.current[i + 4] = node; }}><Sprout bend={bend} /></group></group>)}</group>
    </>
  );
}

/** Fire: his kicking leg swings up and lights. */
export function KickFigure() {
  const leg = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const flames = useRef<THREE.Group>(null);
  const light = useRef<THREE.PointLight>(null);
  return (
    <Touchable attack={8} release={6} onPower={(amount, _, time) => {
      if (leg.current) leg.current.rotation.z = amount * 1.95;
      if (body.current) body.current.rotation.z = amount * 0.22;
      if (light.current) light.current.intensity = amount * 7;
      if (flames.current) {
        flames.current.visible = amount > 0.05;
        flames.current.children.forEach((flame, i) => flame.scale.set(amount, amount * (0.75 + 0.35 * Math.sin(time * 14 + i * 1.9)), amount));
      }
    }}>
      <group ref={body}>
        <Alive sway={0.03}>
          <Body look={{ ...looks.kicker, legs: [[[-0.15, -0.42, 0], [-0.2, -0.95, 0.05], [-0.18, -1.42, 0]]] }} />
          <mesh position={[0, 0.63, 0.16]} rotation={[0.3, 0, 0]} scale={[0.17, 0.09, 0.08]}><sphereGeometry args={[1, 20, 14]} /><Skin color="#c4473a" /></mesh>
          <group ref={leg} position={[0.15, -0.42, 0]}>
            <Limb points={[[0, 0, 0], [0.05, -0.5, 0.04], [0.07, -1.0, 0]]} radius={0.135} color="#23304a" />
            <mesh position={[0.07, -1.08, 0.08]} scale={[0.14, 0.1, 0.24]}><sphereGeometry args={[1, 20, 14]} /><Skin color="#17181a" roughness={0.3} /></mesh>
            <group ref={flames} visible={false}>
              {Array.from({ length: 12 }, (_, i) => {
                const a = i * 2.4;
                const down = 0.45 + (i / 12) * 0.68;
                return (
                  // Flames lean back up the leg and burn upwards once it is raised.
                  <group key={i} position={[0.07 + Math.cos(a) * 0.1, -down, Math.sin(a) * 0.12]} rotation={[Math.sin(a) * 0.5, 0, -1.55 + Math.cos(a) * 0.5]}>
                    <mesh position={[0, 0.24, 0]}><coneGeometry args={[0.11, 0.56, 12]} /><Glow color={i % 3 === 0 ? "#4aa8ff" : i % 3 === 1 ? "#ff6a1f" : "#ffc04a"} opacity={0.8} /></mesh>
                  </group>
                );
              })}
            </group>
            <pointLight ref={light} position={[0.1, -1, 0.5]} color="#ff9a3c" intensity={0} distance={3} />
          </group>
        </Alive>
      </group>
    </Touchable>
  );
}

/** Size: a small doctor with a very large other side. */
export function DoctorFigure() {
  const body = useRef<THREE.Group>(null);
  return (
    <Touchable attack={7} release={6} onPower={(amount, _, time) => {
      if (!body.current) return;
      const size = 0.72 + amount * 0.3 + Math.sin(time * 20) * 0.02 * amount * (1 - amount) * 4;
      body.current.scale.set(size * (1 + amount * 0.16), size, size);
      body.current.position.y = -1.55 * (1 - size) - amount * 0.05;
    }}>
      <group ref={body} scale={0.72} position={[0, -0.43, 0]}>
        <Alive>
          <Body look={looks.doctor} />
          {[-1, 1].map((s) => (
            <group key={s}>
              <Limb points={[[s * 0.2, 1.42, 0], [s * 0.4, 1.66, 0], [s * 0.42, 1.95, 0.05]]} radius={0.05} color="#e0c9a0" />
              <Limb points={[[s * 0.36, 1.6, 0], [s * 0.56, 1.7, 0.02], [s * 0.62, 1.84, 0.05]]} radius={0.04} color="#e0c9a0" />
              <mesh position={[s * 0.48, 1.14, 0]} rotation={[0, 0, s * -1.2]} scale={[0.09, 0.2, 0.06]}><sphereGeometry args={[1, 18, 14]} /><Skin color="#8a5834" /></mesh>
            </group>
          ))}
          <mesh position={[0, 0.98, 0.5]} scale={[0.07, 0.05, 0.05]}><sphereGeometry args={[1, 18, 14]} /><Skin color="#3a2519" roughness={0.2} /></mesh>
          <Limb points={[[-0.2, 0.6, 0.3], [0, 0.22, 0.6], [0.2, 0.6, 0.3]]} radius={0.022} color="#2f3b45" />
          <mesh position={[0, 0.2, 0.62]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.08, 0.08, 0.04, 24]} /><Skin color="#c9d2d8" metalness={0.5} /></mesh>
        </Alive>
      </group>
    </Touchable>
  );
}

/** Hands: arms and petals bloom from the spot you touch. */
export function BloomFigure() {
  const bloom = useRef<THREE.Group>(null);
  const arms = useRef<(THREE.Group | null)[]>([]);
  return (
    <>
      <Touchable attack={7} onPower={(amount, hold, time) => {
        if (!bloom.current) return;
        bloom.current.visible = amount > 0.02;
        bloom.current.position.copy(hold.start).addScaledVector(hold.normal, -0.03);
        bloom.current.quaternion.setFromUnitVectors(OUT, hold.normal);
        bloom.current.scale.setScalar(Math.max(0.001, amount));
        arms.current.forEach((arm, i) => { if (arm) arm.rotation.z = (i / 6) * Math.PI * 2 + Math.sin(time * 3 + i) * 0.16; });
      }}>
        <group scale={0.95}>
          <Alive>
            <Body look={looks.reader} />
            <group position={[0, -0.14, 0.36]} rotation={[0.5, 0, 0]}>
              {[-1, 1].map((s) => <mesh key={s} position={[s * 0.16, 0, 0]} rotation={[0, s * -0.3, 0]}><boxGeometry args={[0.32, 0.4, 0.05]} /><Skin color="#7e4aa5" /></mesh>)}
              {[-1, 1].map((s) => <mesh key={s} position={[s * 0.15, 0, 0.035]} rotation={[0, s * -0.3, 0]}><boxGeometry args={[0.28, 0.36, 0.03]} /><meshStandardMaterial color="#fbf5e6" /></mesh>)}
            </group>
          </Alive>
        </group>
      </Touchable>
      <group ref={bloom} visible={false}>
        {Array.from({ length: 6 }, (_, i) => (
          <group key={i} ref={(node) => { arms.current[i] = node; }}>
            <Limb points={[[0, 0, 0], [0, 0.36, 0.26], [0, 0.72, 0.3]]} radius={0.06} color="#a8714d" />
            <mesh position={[0, 0.8, 0.31]} scale={[0.09, 0.1, 0.05]}><sphereGeometry args={[1, 18, 14]} /><Skin color="#a8714d" /></mesh>
            {[-0.06, -0.02, 0.02, 0.06].map((x) => <mesh key={x} position={[x * 1.1, 0.92 - Math.abs(x) * 0.5, 0.31]} rotation={[0, 0, -x * 4]} scale={[0.018, 0.07, 0.018]}><sphereGeometry args={[1, 10, 8]} /><Skin color="#a8714d" /></mesh>)}
            <mesh position={[-0.13, 0.22, 0.1]} rotation={[0.4, 0, 0.52]} scale={[0.12, 0.26, 0.03]}><sphereGeometry args={[1, 18, 14]} /><Skin color={i % 2 ? "#e79ad0" : "#c770c4"} /></mesh>
          </group>
        ))}
      </group>
    </>
  );
}

/** Machine: panels open, rockets rise, gears turn. */
export function MachineFigure() {
  const doors = useRef<(THREE.Group | null)[]>([]);
  const pods = useRef<(THREE.Group | null)[]>([]);
  const gears = useRef<THREE.Group>(null);
  const cannons = useRef<(THREE.Group | null)[]>([]);
  return (
    <Touchable attack={5} release={5} onPower={(amount, _, time) => {
      doors.current.forEach((door, i) => { if (door) door.rotation.y = (i ? 1 : -1) * amount * 2.2; });
      pods.current.forEach((pod) => { if (pod) { pod.position.y = 0.42 + amount * 0.4; pod.visible = amount > 0.03; } });
      cannons.current.forEach((cannon) => cannon?.scale.set(1, 0.05 + amount, 1));
      if (gears.current) {
        gears.current.position.z = 0.3 + amount * 0.14;
        gears.current.children.forEach((gear, i) => { gear.rotation.z = (i ? -1 : 1) * time * (0.4 + amount * 4) + (i ? 0.3 : 0); });
      }
    }}>
      <Alive sway={0.03}>
        <Body look={looks.machine} />
        <group ref={gears} position={[0, 0.22, 0.3]}>
          <group position={[-0.1, 0.06, 0]}><Gear /></group>
          <group position={[0.16, -0.1, 0]}><Gear teeth={8} radius={0.11} color="#c9d2d8" /></group>
        </group>
        {[-1, 1].map((s, i) => (
          <group key={s}>
            <group position={[s * 0.31, 0.2, 0.43]} ref={(node) => { doors.current[i] = node; }}>
              <mesh position={[-s * 0.155, 0, 0]}><boxGeometry args={[0.3, 0.56, 0.05]} /><Skin color="#93a1ab" metalness={0.4} /></mesh>
              <mesh position={[-s * 0.25, 0, 0.04]} scale={0.03}><sphereGeometry args={[1, 12, 10]} /><Skin color="#f2c14b" metalness={0.4} /></mesh>
            </group>
            <group position={[s * 0.62, 0.42, -0.12]} ref={(node) => { pods.current[i] = node; }}>
              {[-0.1, 0.1].map((x) => (
                <group key={x} position={[x, 0, 0]}>
                  <mesh><cylinderGeometry args={[0.08, 0.08, 0.36, 18]} /><Skin color="#e9eef1" /></mesh>
                  <mesh position={[0, 0.27, 0]}><coneGeometry args={[0.08, 0.2, 18]} /><Skin color="#c4302b" /></mesh>
                </group>
              ))}
            </group>
            <group position={[s * 0.86, -0.26, 0.28]} rotation={[Math.PI / 2 - 0.4, 0, 0]} scale={[1, 0.05, 1]} ref={(node) => { cannons.current[i] = node; }}>
              <mesh position={[0, 0.24, 0]}><cylinderGeometry args={[0.12, 0.15, 0.48, 22]} /><Skin color="#5b6870" metalness={0.5} /></mesh>
              <mesh position={[0, 0.49, 0]}><cylinderGeometry args={[0.08, 0.08, 0.02, 22]} /><meshBasicMaterial color="#ffc84a" /></mesh>
            </group>
          </group>
        ))}
      </Alive>
    </Touchable>
  );
}

/** Soul: his spirit floats out while the music stops. */
export function SoulFigure() {
  const body = useRef<THREE.Group>(null);
  const soul = useRef<THREE.Group>(null);
  const bow = useRef<THREE.Group>(null);
  return (
    <>
      <Touchable attack={3} release={3} onPower={(amount, _, time) => {
        if (body.current) {
          body.current.rotation.x = amount * 0.22;
          body.current.rotation.z = -amount * 0.1;
        }
        if (bow.current) bow.current.position.x = 0.1 + Math.sin(time * 3) * 0.12 * (1 - amount);
        if (soul.current) {
          soul.current.visible = amount > 0.02;
          soul.current.position.set(amount * 0.72 + Math.sin(time * 1.3) * 0.06, -0.15 + amount * 0.55 + Math.sin(time * 2) * 0.05, 0.15 + amount * 0.3);
          soul.current.rotation.z = -amount * 0.3 + Math.sin(time * 1.7) * 0.08;
          soul.current.scale.setScalar(0.5 + amount * 0.45);
          fade(soul.current, amount * 0.55);
        }
      }}>
        <group ref={body}>
          <Alive>
            <Body look={looks.musician} />
            {[-1, 1].map((s) => <mesh key={s} position={[s * 0.13, 1.07, 0.33]} scale={[0.085, 0.1, 0.05]}><sphereGeometry args={[1, 20, 14]} /><meshBasicMaterial color="#15101c" /></mesh>)}
            <mesh position={[0, 0.97, 0.375]} rotation={[0, 0, Math.PI]} scale={[1, 1, 0.4]}><coneGeometry args={[0.035, 0.07, 3]} /><meshBasicMaterial color="#15101c" /></mesh>
            {[-0.09, -0.03, 0.03, 0.09].map((x) => <mesh key={x} position={[x, 0.86, 0.35]} scale={[0.008, 0.045, 0.01]}><boxGeometry args={[2, 2, 2]} /><meshBasicMaterial color="#15101c" /></mesh>)}
            <group position={[-0.24, 0.42, 0.44]} rotation={[0, 0, 1.05]}>
              {[-0.13, 0.13].map((y) => <mesh key={y} position={[0, y, 0]} scale={[0.15, 0.15, 0.05]}><sphereGeometry args={[1, 24, 16]} /><Skin color="#a4572a" roughness={0.2} /></mesh>)}
              <mesh position={[0, 0.42, 0.02]}><boxGeometry args={[0.045, 0.42, 0.04]} /><Skin color="#2a1a12" /></mesh>
            </group>
            <group ref={bow} position={[0.1, 0.3, 0.54]} rotation={[0, 0, 1.15]}><mesh><cylinderGeometry args={[0.013, 0.013, 0.95, 10]} /><Skin color="#e9d9b0" /></mesh></group>
          </Alive>
        </group>
      </Touchable>
      <group ref={soul} visible={false}>
        <mesh position={[0, 1.0, 0]} scale={[0.32, 0.38, 0.3]}><sphereGeometry args={[1, 28, 20]} /><Glow color="#58e0d0" /></mesh>
        {[0.62, 0.36, 0.12, -0.1, -0.3, -0.46].map((y, i) => <mesh key={y} position={[Math.sin(i * 0.9) * 0.08, y, 0]} scale={[0.36 - i * 0.05, 0.22, 0.24 - i * 0.03]}><sphereGeometry args={[1, 24, 16]} /><Glow color="#3fbfc9" /></mesh>)}
        {[-1, 1].map((s) => <mesh key={s} position={[s * 0.11, 1.03, 0.29]} scale={[0.05, 0.075, 0.03]}><sphereGeometry args={[1, 14, 12]} /><Glow color="#ffffff" /></mesh>)}
      </group>
    </>
  );
}

/** Water: one palm strike and ripples spread from the spot you touch. */
export function TideFigure() {
  const rings = useRef<(THREE.Mesh | null)[]>([]);
  const water = useRef<THREE.Group>(null);
  const drops = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  return (
    <>
      <Touchable release={3} onPower={(amount, hold, time) => {
        if (water.current) {
          water.current.visible = amount > 0.02;
          water.current.position.copy(hold.now).addScaledVector(hold.normal, 0.2);
          water.current.quaternion.setFromUnitVectors(OUT, hold.normal);
        }
        rings.current.forEach((ring, i) => {
          const p = (time * 0.9 + i / 5) % 1;
          ring?.scale.set(0.1 + p * 1.25, 0.1 + p * 1.25, 1);
          fade(ring, (1 - p) * amount);
        });
        drops.current?.children.forEach((drop, i) => {
          const p = (time * 1.3 + i * 0.37) % 1;
          const a = i * 2.4;
          drop.position.set(Math.cos(a) * p * 1.1, Math.sin(a) * p * 0.9 - p * p * 0.5, 0.15 + Math.sin(p * Math.PI) * 0.3);
          drop.scale.setScalar(0.06 * (1 - p) * amount + 0.0001);
        });
        body.current?.rotation.set(0, Math.sin(time * 5) * 0.1 * amount, 0);
      }}>
        <group ref={body}>
          <Alive sway={0.03}>
            <Body look={looks.tide} />
            <mesh position={[0, 1.5, -0.1]} rotation={[-0.35, 0, 0]} scale={[0.05, 0.32, 0.26]}><sphereGeometry args={[1, 20, 16]} /><Skin color="#2c6a78" /></mesh>
            {[-1, 1].map((s) => <mesh key={s} position={[s * 0.42, 1.08, -0.05]} rotation={[0, 0, s * -0.9]} scale={[0.05, 0.2, 0.14]}><sphereGeometry args={[1, 18, 14]} /><Skin color="#2c6a78" /></mesh>)}
            <Limb points={[[-0.32, 0.56, 0.34], [-0.05, 0.2, 0.42], [0.22, -0.36, 0.32]]} radius={0.05} color="#c4473a" />
          </Alive>
        </group>
      </Touchable>
      <group ref={water} visible={false}>
        {Array.from({ length: 5 }, (_, i) => <mesh key={i} ref={(node) => { rings.current[i] = node; }}><torusGeometry args={[1, 0.045, 12, 64]} /><Glow color={i % 2 ? "#8fe8ff" : "#3fb4e6"} /></mesh>)}
        <group ref={drops}>{Array.from({ length: 18 }, (_, i) => <mesh key={i}><sphereGeometry args={[1, 14, 12]} /><Skin color="#8fe0ff" roughness={0.1} /></mesh>)}</group>
      </group>
    </>
  );
}
