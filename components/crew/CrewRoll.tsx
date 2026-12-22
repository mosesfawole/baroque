import Link from "next/link";
import CharacterArt from "@/components/characters/CharacterArt";
import type { Character } from "@/types";

export const bountyOf = (person: Character) => Number((person.bounty ?? "0").replace(/\D/g, ""));

/** The crew, loudest bounty first. */
export default function CrewRoll({ characters }: { characters: Character[] }) {
  const sorted = [...characters].sort((a, b) => bountyOf(b) - bountyOf(a));
  const top = bountyOf(sorted[0]);
  return (
    <ol className="roll">
      {sorted.map((person) => (
        <li key={person.id}>
          <Link href={`/character/${person.id}`}>
            <CharacterArt character={person} sizes="160px" className="roll-art" />
            <span className="roll-name">{person.name}</span>
            <span className="roll-role">{person.role}</span>
            <span className="roll-bounty">
              {bountyOf(person).toLocaleString("en-US")}
              <i aria-hidden="true" style={{ width: `${Math.max(0.6, (bountyOf(person) / top) * 100)}%` }} />
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
