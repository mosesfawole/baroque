"use client";

import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { spherePoints } from "../pieces/shared";
import { Body } from "./body";
import { Ball, Fireball, Glow, fade } from "./effects";
import { looks } from "./looks";
import { Alive, Skin, Spike } from "./parts";
import { AboveGround, Melting, Touchable } from "./powers";

const GUISES = [looks.captain, looks.swords, looks.weather, looks.gardener];

/** Copy: a spin, and he is somebody else. */
export function CopyFigure() {
  const spin = useRef<THREE.Group>(null);
  const self = useRef<THREE.Group>(null);
  const others = useRef<(THREE.Group | null)[]>([]);
  const turn = useRef({ guise: -1, held: false });
  return (
    <group ref={spin}>
      <Touchable attack={5} release={4} onPower={(amount, hold) => {
        if (hold.held && !turn.current.held) turn.current.guise = (turn.current.guise + 1) % GUISES.length;
        turn.current.held = hold.held;
        const changed = amount > 0.5;
        if (spin.current) {
          spin.current.rotation.y = amount * Math.PI * 4;
          const squeeze = 1 - Math.sin(amount * Math.PI) * 0.35;
          spin.current.scale.set(squeeze, 1 + (1 - squeeze) * 0.3, squeeze);
        }
        if (self.current) self.current.visible = !changed;
        others.current.forEach((other, i) => { if (other) other.visible = changed && i === turn.current.guise; });
      }}>
        <Alive>
          <group ref={self}>
            <Body look={looks.copycat} />
            {[-1, 1].map((s) => <Spike key={s} position={[s * 0.2, 0.62, -0.12]} rotation={[-0.5, 0, -s * 0.9]} length={0.7} width={0.16} thick={0.3} color="#e6b34a" />)}
          </group>
          {GUISES.map((look, i) => <group key={i} visible={false} ref={(node) => { others.current[i] = node; }}><Body look={look} /></group>)}
        </Alive>
      </Touchable>
    </group>
  );
}

/** Wax: melts into a puddle, then sets again. */
export function WaxFigure() {
  const [melt] = useState<THREE.IUniform<number>>(() => ({ value: 0 }));
  const setMelt = useRef(melt);
  const flames = useRef<(THREE.Mesh | null)[]>([]);
  return (
    <Touchable attack={2.2} release={2.6} onPower={(amount, _, time) => {
      setMelt.current.value = amount;
      flames.current.forEach((flame, i) => flame?.scale.set(1, 1 + 0.25 * Math.sin(time * 11 + i * 2), 1));
    }}>
      <Melting melt={melt}>
        <Alive>
          <Body look={looks.wax} />
          {[-0.66, 0.66].map((x, i) => (
            <group key={x} position={[x, 0.56, 0.36]}>
              <mesh><cylinderGeometry args={[0.09, 0.1, 0.42, 24, 6]} /><Skin color={i ? "#d99ab0" : "#8fc1c9"} /></mesh>
              {[0, 2, 4].map((a) => <mesh key={a} position={[Math.cos(a) * 0.085, 0.1 - a * 0.03, Math.sin(a) * 0.085]} scale={[0.03, 0.09, 0.03]}><sphereGeometry args={[1, 12, 10]} /><Skin color={i ? "#d99ab0" : "#8fc1c9"} /></mesh>)}
              <mesh position={[0, 0.31, 0]} ref={(node) => { flames.current[i] = node; }}><coneGeometry args={[0.055, 0.2, 14]} /><meshBasicMaterial color="#ffb84a" /></mesh>
            </group>
          ))}
          {[-0.24, -0.08, 0.09, 0.25].map((x, i) => <mesh key={x} position={[x, -0.5 - (i % 2) * 0.08, 0.2]} scale={[0.05, 0.17, 0.05]}><sphereGeometry args={[1, 14, 12]} /><Skin color="#e8dfc8" /></mesh>)}
          <mesh position={[0, -1.55, 0]} scale={[0.75, 0.07, 0.55]}><sphereGeometry args={[1, 32, 16]} /><Skin color="#efe7d2" /></mesh>
        </Alive>
      </Melting>
    </Touchable>
  );
}

/** Weight: floats while held, then lands far heavier than she looks. */
export function WeightFigure() {
  const body = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Group>(null);
  const fall = useRef({ height: 0, speed: 0, impact: 0 });
  return (
    <>
      <Touchable onPower={(_, hold, time, step) => {
        const f = fall.current;
        if (hold.held) {
          f.speed = 0;
          f.height = THREE.MathUtils.damp(f.height, 0.42 + Math.sin(time * 2.5) * 0.05, 3, step);
        } else if (f.height > 0) {
          f.speed += 16 * step;
          f.height -= f.speed * step;
          if (f.height <= 0) {
            f.impact = Math.min(1, f.speed / 3.5);
            f.height = 0;
            f.speed = 0;
          }
        }
        f.impact = Math.max(0, f.impact - step * 1.5);
        const squash = f.impact ** 2 * 0.35;
        if (body.current) {
          body.current.position.y = f.height - 1.55 * squash;
          body.current.scale.set(1 + squash * 0.7, 1 - squash, 1 + squash * 0.7);
          body.current.rotation.z = f.height * 0.18 * Math.sin(time * 1.7);
        }
        if (ring.current) {
          ring.current.visible = f.impact > 0;
          ring.current.scale.setScalar(0.4 + (1 - f.impact) * 1.7);
          fade(ring.current, f.impact);
        }
      }}>
        <group ref={body} scale={0.9}>
          <Alive>
            <Body look={looks.feather} />
            <mesh position={[0, -0.98, 0]} scale={[0.6, 0.2, 0.45]}><torusGeometry args={[0.85, 0.24, 14, 40]} /><Skin color="#fff1dc" /></mesh>
          </Alive>
        </group>
      </Touchable>
      <group ref={ring} position={[0, -1.52, 0]} visible={false}>
        <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1, 0.05, 10, 60]} /><Glow color="#ffd9a0" /></mesh>
        {Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[Math.cos(i * 0.63) * 0.9, 0.08, Math.sin(i * 0.63) * 0.9]} scale={0.07}><icosahedronGeometry args={[1, 0]} /><meshStandardMaterial color="#b79a75" transparent /></mesh>)}
      </group>
    </>
  );
}

/** Baseballs: every pitch ends in a bang. */
export function PitchFigure() {
  const pitches = useRef<(THREE.Group | null)[]>([]);
  const bangs = useRef<(THREE.Group | null)[]>([]);
  const lean = useRef<THREE.Group>(null);
  const start = useRef(0);
  return (
    <>
      <Touchable release={3} onPower={(amount, hold, time) => {
        if (amount === 0) start.current = time;
        const since = (time - start.current) * 0.95;
        if (lean.current) lean.current.rotation.z = -Math.sin(since * Math.PI * 2 * 1.5) * 0.12 * amount;
        for (let i = 0; i < 3; i += 1) {
          const run = since - i / 3;
          const p = run % 1;
          const ball = pitches.current[i];
          const bang = bangs.current[i];
          const active = amount > 0.02 && run > 0;
          const side = [-1.15, 0.15, -0.6][i];
          const x = THREE.MathUtils.lerp(0.98, side, p / 0.6);
          if (ball) {
            ball.visible = active && p < 0.6;
            ball.position.set(x, 0.85 + Math.sin((p / 0.6) * Math.PI) * 0.55 - (p / 0.6) * 1.2, 0.2 + p * 1.2);
            ball.rotation.set(time * 9, time * 5, 0);
          }
          if (bang) {
            const b = (p - 0.6) / 0.4;
            bang.visible = active && b > 0;
            bang.position.set(side, -0.35, 0.92);
            bang.scale.setScalar(0.2 + b * 0.75);
            fade(bang, (1 - b) * 0.8);
          }
        }
      }}>
        <group ref={lean}>
          <Alive sway={0.03}>
            <Body look={looks.pitcher} />
            <group position={[0.98, 0.97, 0.18]}><Ball /></group>
            <mesh position={[-0.72, -0.22, 0.36]} scale={[0.22, 0.24, 0.13]}><sphereGeometry args={[1, 24, 18]} /><Skin color="#7a4526" /></mesh>
          </Alive>
        </group>
      </Touchable>
      {[0, 1, 2].map((i) => (
        <group key={i}>
          <group visible={false} ref={(node) => { pitches.current[i] = node; }}><Ball /></group>
          <group visible={false} ref={(node) => { bangs.current[i] = node; }}><Fireball /></group>
        </group>
      ))}
    </>
  );
}

/** Digging: down through the floor, and up somewhere else. */
export function DigFigure() {
  const body = useRef<THREE.Group>(null);
  const mound = useRef<THREE.Group>(null);
  const travel = useRef(0);
  return (
    <group scale={0.92} position={[0, 0.02, 0]}>
      <Touchable attack={4} release={4} onPower={(amount, _, time, step) => {
        if (amount > 0.85) travel.current += step * 1.8;
        else if (amount === 0) travel.current = THREE.MathUtils.damp(travel.current, Math.round(travel.current / (Math.PI * 2)) * Math.PI * 2, 2, step);
        const x = Math.sin(travel.current) * 0.7;
        if (body.current) {
          body.current.position.set(x, -amount * 3.3, 0);
          body.current.rotation.y = amount * 7;
        }
        if (mound.current) {
          mound.current.position.set(x, -1.5, 0.02);
          mound.current.scale.set(1, 0.35 + amount * 1.5 + Math.sin(time * 18) * 0.12 * amount, 1);
        }
      }}>
        <AboveGround level={-1.36}>
          <group ref={body}>
            <Alive sway={0.03}>
              <group scale={0.84} position={[0, -0.24, 0]}>
                <Body look={looks.digger} />
                {[-1, 1].map((s) => [-0.4, -0.13, 0.13, 0.4].map((f) => <Spike key={`${s}${f}`} position={[s * 0.66, 0.4, 0.46]} rotation={[0.5, 0, f - s * 0.1]} length={0.44} width={0.055} color="#f0e3c8" />))}
              </group>
            </Alive>
          </group>
        </AboveGround>
        <group ref={mound} position={[0, -1.5, 0]}>
          {Array.from({ length: 16 }, (_, i) => {
            const a = i * 2.4;
            const r = 0.12 + (i / 16) * 0.5;
            return <mesh key={i} position={[Math.cos(a) * r, 0.18 - r * 0.2, Math.sin(a) * r * 0.8]} rotation={[a, a, 0]} scale={0.17}><icosahedronGeometry args={[1, 0]} /><meshStandardMaterial color={i % 2 ? "#6f4a2b" : "#875c37"} roughness={1} flatShading /></mesh>;
          })}
        </group>
      </Touchable>
      <mesh position={[0, -1.58, 0]}><cylinderGeometry args={[1.45, 1.3, 0.22, 48]} /><meshStandardMaterial color="#5a3b23" roughness={1} /></mesh>
    </group>
  );
}

/** Explosions: from wherever he is touched. */
export function BombFigure() {
  const body = useRef<THREE.Group>(null);
  const blast = useRef<THREE.Group>(null);
  const sparks = useRef<THREE.Group>(null);
  const directions = useMemo(() => spherePoints(26), []);
  const start = useRef(0);
  return (
    <>
      <Touchable release={4} onPower={(amount, hold, time) => {
        if (amount === 0) start.current = time;
        const phase = ((time - start.current) * 1.5) % 1;
        body.current?.position.set(Math.sin(time * 70) * 0.02 * amount, 0, 0);
        for (const [group, size] of [[blast.current, 0.25 + phase * 1.15], [sparks.current, 0.3 + phase * 1.5]] as const) {
          if (!group) continue;
          group.visible = amount > 0.02;
          group.position.copy(hold.start).addScaledVector(hold.normal, 0.12);
          group.scale.setScalar(size * Math.sqrt(amount));
          fade(group, (1 - phase) * 0.85);
        }
      }}>
        <group ref={body}>
          <Alive>
            <Body look={looks.bomber} />
            <mesh position={[0.7, 0.92, 0.3]}><sphereGeometry args={[0.17, 24, 18]} /><Skin color="#1c1a1d" roughness={0.2} /></mesh>
            <Spike position={[0.7, 1.06, 0.3]} rotation={[0, 0, -0.4]} length={0.16} width={0.03} color="#e9d9b0" />
            <mesh position={[0.77, 1.24, 0.3]}><icosahedronGeometry args={[0.055, 1]} /><meshBasicMaterial color="#ffb03a" /></mesh>
          </Alive>
        </group>
      </Touchable>
      <group ref={blast} visible={false}><Fireball /></group>
      <group ref={sparks} visible={false}>{directions.map((d, i) => <mesh key={i} position={[d.x * 0.8, d.y * 0.8, d.z * 0.8]} scale={0.04}><icosahedronGeometry args={[1, 0]} /><Glow color="#ffd36b" /></mesh>)}</group>
    </>
  );
}
