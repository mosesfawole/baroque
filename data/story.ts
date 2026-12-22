/** The officer ranks, from the top down. Partners without a page have a note instead. */
export interface Rank {
  number: string;
  agent: string;
  partner?: string;
  partnerCodename?: string;
  partnerNote?: string;
}

export const ranks: Rank[] = [
  { number: "0", agent: "mr-0", partner: "robin", partnerCodename: "Miss All Sunday" },
  { number: "1", agent: "mr-1", partner: "miss-doublefinger" },
  { number: "2", agent: "mr-2", partnerNote: "Works alone. No partner was ever assigned." },
  { number: "3", agent: "mr-3", partnerNote: "Partner: Miss Goldenweek. No file here yet." },
  { number: "4", agent: "mr-4", partner: "miss-merry-christmas" },
  { number: "5", agent: "mr-5", partner: "miss-valentines-day" },
];

/** Who beat whom in the final fights for Alabasta. */
export const matchups = [
  { crew: ["luffy"], agents: ["mr-0"] },
  { crew: ["zoro"], agents: ["mr-1"] },
  { crew: ["nami"], agents: ["miss-doublefinger"] },
  { crew: ["sanji"], agents: ["mr-2"] },
  { crew: ["usopp", "chopper"], agents: ["mr-4", "miss-merry-christmas"] },
];

/** The other side of this character's fight, if they had one. */
export function rivalsOf(id: string) {
  const fight = matchups.find((entry) => entry.crew.includes(id) || entry.agents.includes(id));
  if (!fight) return null;
  const won = fight.crew.includes(id);
  return { won, ids: won ? fight.agents : fight.crew };
}
