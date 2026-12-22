import Image from "next/image";
import { pieces } from "@/data/pieces";
import type { Character } from "@/types";

interface Props {
  character: Character;
  sizes: string;
  className?: string;
  eager?: boolean;
}

/** The character's own picture if one was added, otherwise their original 3D figure. */
export default function CharacterArt({ character, sizes, className = "", eager = false }: Props) {
  const piece = pieces[character.id];

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{
        background: `radial-gradient(circle at 50% 45%, ${character.color}38 0%, #15131a 72%)`,
      }}
    >
      <Image
        src={character.image ?? `/pieces/${character.id}.webp`}
        alt={character.image ? character.name : `${piece.title}: ${piece.note}`}
        fill
        sizes={sizes}
        loading={eager ? "eager" : "lazy"}
        className={character.image ? "object-cover object-top" : "object-contain p-3"}
      />
    </div>
  );
}
