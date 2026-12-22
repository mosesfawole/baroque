"use client";

import type { ComponentType } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { BladeFigure, RubberFigure, SandFigure, ThornFigure } from "./figures";
import { BombFigure, CopyFigure, DigFigure, PitchFigure, WaxFigure, WeightFigure } from "./figures/agents";
import {
  BloomFigure, DoctorFigure, KickFigure, MachineFigure, SeedFigure,
  SoulFigure, StormFigure, SwordFigure, TideFigure,
} from "./figures/crew";

const FIGURES: Record<string, ComponentType> = {
  "mr-0": SandFigure,
  "mr-1": BladeFigure,
  "miss-doublefinger": ThornFigure,
  "mr-2": CopyFigure,
  "mr-3": WaxFigure,
  "miss-valentines-day": WeightFigure,
  "mr-4": PitchFigure,
  "miss-merry-christmas": DigFigure,
  "mr-5": BombFigure,
  luffy: RubberFigure,
  zoro: SwordFigure,
  nami: StormFigure,
  usopp: SeedFigure,
  sanji: KickFigure,
  chopper: DoctorFigure,
  robin: BloomFigure,
  franky: MachineFigure,
  brook: SoulFigure,
  jinbe: TideFigure,
};

interface CharacterModelProps {
  characterId: string;
  color: string;
}

export default function CharacterModel({ characterId, color }: CharacterModelProps) {
  const Figure = FIGURES[characterId];

  return (
    <Canvas
      camera={{ position: [0, 0, 5.2], fov: 45 }}
      dpr={[1, 1.5]}
      style={{ background: "transparent" }}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 5, 5]} intensity={2.2} />
      <directionalLight position={[-5, 1, -3]} intensity={1.6} color={color} />
      {Figure ? <Figure /> : null}
      <OrbitControls enablePan={false} enableZoom={false} minPolarAngle={0.9} maxPolarAngle={1.8} makeDefault />
      {/* Reflections are drawn here, so nothing is downloaded from another site. */}
      <Environment resolution={128} frames={1}>
        <Lightformer intensity={2.5} position={[0, 4, 2]} scale={[8, 3, 1]} />
        <Lightformer intensity={1.4} position={[-5, 0, 2]} scale={[3, 6, 1]} />
        <Lightformer intensity={1.2} position={[5, -1, 1]} scale={[3, 6, 1]} color={color} />
      </Environment>
    </Canvas>
  );
}
