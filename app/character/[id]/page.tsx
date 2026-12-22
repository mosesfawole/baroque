import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CharacterArt from "@/components/characters/CharacterArt";
import PieceViewer from "@/components/detail/PieceViewer";
import MarkUncovered from "@/components/file/MarkUncovered";
import Footer from "@/components/ui/Footer";
import Navbar from "@/components/ui/Navbar";
import { baroqueAgents } from "@/data/baroque";
import { rivalsOf } from "@/data/story";
import { strawHatCrew } from "@/data/strawhat";
import { withImages } from "@/lib/images";

const allCharacters = withImages([...baroqueAgents, ...strawHatCrew]);

export async function generateStaticParams() {
  return allCharacters.map((character) => ({ id: character.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const character = allCharacters.find((entry) => entry.id === id);

  if (!character) {
    return { title: "Character Not Found" };
  }

  return {
    title: `${character.name} - Character Profile`,
    description: character.description,
  };
}

export default async function CharacterDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const character = allCharacters.find((entry) => entry.id === id);

  if (!character) {
    notFound();
  }

  const isBaroque = character.faction === "baroque";
  const group = allCharacters.filter((entry) => entry.faction === character.faction);
  const index = group.indexOf(character);
  const next = group[(index + 1) % group.length];
  const previous = group[(index - 1 + group.length) % group.length];
  const fight = rivalsOf(id);
  const rivals = fight?.ids.map((rival) => allCharacters.find((entry) => entry.id === rival)!) ?? [];

  return (
    <>
      <Navbar />
      <MarkUncovered id={id} />
      <main id="main-content" className={isBaroque ? "desk" : "deck"}>
        <div className="wrap file">
          <Link href={isBaroque ? "/baroque" : "/strawhat"} className="file-back">
            Back to {isBaroque ? "the agents" : "the crew"}
          </Link>
          <div className="file-visual">
            <PieceViewer character={character} />
            {character.image ? <CharacterArt character={character} sizes="560px" className="file-photo" /> : null}
          </div>
          <article className="file-sheet">
            <p className="file-alias">{character.codename}</p>
            <h1>{character.name}</h1>
            <p className="file-lead">{character.description}</p>
            <dl>
              <div><dt>Role</dt><dd>{character.role}</dd></div>
              {character.bounty ? <div><dt>Bounty</dt><dd>{character.bounty}</dd></div> : null}
              <div><dt>Nature</dt><dd>{character.personality}</dd></div>
            </dl>
            <section className="file-power">
              <h2>{character.ability.name}</h2>
              <p className="file-type">{character.ability.type === "None" ? "Skill, not a Devil Fruit" : `${character.ability.type} Devil Fruit`}</p>
              <p>{character.ability.description}</p>
            </section>
            {fight ? (
              <section className="file-fight">
                <h2>{fight.won ? "Beat in Alabasta" : "Beaten in Alabasta by"}</h2>
                <ul>
                  {rivals.map((rival) => (
                    <li key={rival.id}>
                      <Link href={`/character/${rival.id}`}>
                        <CharacterArt character={rival} sizes="80px" className="file-rival" />
                        {rival.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </article>
        </div>
        <nav aria-label="More files" className="wrap file-nav">
          <Link href={`/character/${previous.id}`}><small>Previous</small>{previous.name}</Link>
          <Link href={`/character/${next.id}`}><small>Next</small>{next.name}</Link>
        </nav>
      </main>
      <Footer />
    </>
  );
}
