import Link from "next/link";
import CharacterArt from "@/components/characters/CharacterArt";
import { matchups } from "@/data/story";
import type { Character } from "@/types";

/** The fights that brought the organization down. */
export default function Matchups({ characters }: { characters: Character[] }) {
  const find = (id: string) => characters.find((entry) => entry.id === id)!;
  const side = (ids: string[], beaten = false) => (
    <div className={`fight-side ${beaten ? "is-beaten" : ""}`}>
      {ids.map((id) => {
        const person = find(id);
        return (
          <Link key={id} href={`/character/${id}`}>
            <CharacterArt character={person} sizes="120px" className="fight-art" />
            <span>{beaten ? person.codename : person.name}</span>
          </Link>
        );
      })}
    </div>
  );
  return (
    <section className="fights" aria-labelledby="fights-title">
      <div className="wrap">
        <h2 id="fights-title" className="shout">Then the crew arrived.</h2>
        <p className="fights-intro">Five fights in Alabasta ended the organization. Pick anyone to open their file.</p>
        <ol className="fight-list">
          {matchups.map((fight) => (
            <li key={fight.crew[0]}>
              {side(fight.crew)}
              <span className="fight-word">beat</span>
              {side(fight.agents, true)}
            </li>
          ))}
        </ol>
        <Link href="/strawhat" className="btn btn-navy">Meet the full crew</Link>
      </div>
    </section>
  );
}
