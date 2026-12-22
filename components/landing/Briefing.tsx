"use client";

import { useState } from "react";
import Link from "next/link";
import Redacted from "@/components/file/Redacted";

const TOTAL = 5;

/** A short briefing with its key words blacked out. */
export default function Briefing() {
  const [open, setOpen] = useState<string[]>([]);
  const hidden = (word: string, label: string) => (
    <Redacted open={open.includes(word)} onOpen={() => setOpen((words) => [...words, word])} label={label}>
      {word}
    </Redacted>
  );
  const done = open.length === TOTAL;
  return (
    <section className="briefing" aria-labelledby="briefing-title">
      <div className="briefing-sheet">
        <h2 id="briefing-title">The briefing</h2>
        <p className="briefing-text">
          Nobody at Baroque Works used a real name. Men were called by {hidden("numbers", "how men were named")},
          and most of the women by {hidden("holidays", "how women were named")}. Few agents knew who gave the orders.
          It was {hidden("Crocodile", "the leader")}, a man the desert kingdom of Alabasta cheered as a{" "}
          {hidden("hero", "what the public called the leader")} while he planned to {hidden("take its throne", "the plan")}.
        </p>
        <div className="briefing-foot">
          <p aria-live="polite">
            {done ? "Everything is uncovered. Now meet the people." : `Tap the black lines. ${open.length} of ${TOTAL} uncovered.`}
          </p>
          <Link href="/baroque" className="btn btn-red">See the chain of command</Link>
        </div>
      </div>
    </section>
  );
}
