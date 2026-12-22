import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Character } from "@/types";

const TYPES = ["webp", "png", "jpg", "jpeg"];

/**
 * Uses public/characters/<id>.(webp|png|jpg) when that file exists.
 * Characters without a picture fall back to their original 3D figure.
 */
export function withImages(characters: Character[]): Character[] {
  return characters.map((character) => {
    const type = TYPES.find((ext) =>
      existsSync(join(process.cwd(), "public", "characters", `${character.id}.${ext}`)),
    );
    return type ? { ...character, image: `/characters/${character.id}.${type}` } : character;
  });
}
