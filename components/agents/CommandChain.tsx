"use client";

import Link from "next/link";
import CharacterArt from "@/components/characters/CharacterArt";
import Redacted from "@/components/file/Redacted";
import { ranks } from "@/data/story";
import { useUncovered } from "@/lib/uncovered";
import type { Character } from "@/types";

export default function CommandChain({ characters }: { characters: Character[] }) {
  const { ids, uncover, coverAll } = useUncovered();
  const people = ranks.flatMap((rank) => [rank.agent, rank.partner ?? []].flat());
  const found = people.filter((id) => ids.includes(id)).length;
  const all = found === people.length;

  const card = (id: string, codename?: string) => {
    const person = characters.find((entry) => entry.id === id)!;
    const alias = codename ?? person.codename;
    return (
      <article className="agent">
        <Link href={`/character/${id}`} className="agent-art" aria-label={`Open the file on ${alias}`}>
          <CharacterArt character={person} sizes="(max-width: 700px) 45vw, 300px" className="aspect-[4/3] w-full" />
        </Link>
        <div className="agent-text">
          <h3><Link href={`/character/${id}`}>{alias}</Link></h3>
          <p>
            <span className="label">Real name</span>
            <Redacted open={ids.includes(id)} onOpen={() => uncover(id)} label={`the real name of ${alias}`}>
              {person.name}
            </Redacted>
          </p>
          <p><span className="label">Power</span>{person.ability.name}</p>
        </div>
      </article>
    );
  };

  return (
    <div className="wrap">
      <div className="chain-bar">
        <p aria-live="polite"><strong>{found}</strong> of {people.length} real names uncovered</p>
        <button type="button" className="btn btn-line" onClick={() => (all ? coverAll() : uncover(...people))}>
          {all ? "Hide the names again" : "Uncover everyone"}
        </button>
      </div>
      <ol className="chain">
        {ranks.map((rank) => (
          <li key={rank.number} className="rank">
            <p className="rank-number"><span className="sr-only">Rank </span>{rank.number}</p>
            <div className="rank-pair">
              {card(rank.agent)}
              {rank.partner ? card(rank.partner, rank.partnerCodename) : <p className="agent-missing">{rank.partnerNote}</p>}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
