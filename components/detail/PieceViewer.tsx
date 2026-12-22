"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useInView, useReducedMotion } from "framer-motion";
import { pieces } from "@/data/pieces";
import { POWER_EVENT } from "@/components/three/figures/event";
import type { Character } from "@/types";

const CharacterModel = dynamic(() => import("@/components/three/CharacterModel"), { ssr: false });

/** The live 3D figure. The still picture stays until the visitor can see it. */
export default function PieceViewer({ character }: { character: Character }) {
  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(box, { margin: "100px" });
  const reduceMotion = useReducedMotion();
  const [asked, setAsked] = useState(false);
  const piece = pieces[character.id];
  const live = inView && (!reduceMotion || asked);
  return (
    <figure className="viewer">
      <div ref={box} className="viewer-stage" style={{ background: `radial-gradient(circle at 50% 45%, ${character.color}40, #15131a 72%)` }}>
        {live ? (
          <CharacterModel characterId={character.id} color={character.color} />
        ) : (
          <Image src={`/pieces/${character.id}.webp`} alt="" fill sizes="(max-width: 900px) 90vw, 560px" className="object-contain p-10" loading="eager" />
        )}
      </div>
      <figcaption>
        <strong>{piece.title}</strong> {piece.note}
        {reduceMotion && !asked ? (
          <button type="button" onClick={() => setAsked(true)}>Play the 3D version</button>
        ) : (
          <span>{piece.power} Drag the background to turn.</span>
        )}
        {live ? <button type="button" onClick={() => window.dispatchEvent(new Event(POWER_EVENT))}>Use power</button> : null}
      </figcaption>
    </figure>
  );
}
