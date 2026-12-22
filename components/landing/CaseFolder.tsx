"use client";

import { useState } from "react";
import Link from "next/link";
import CharacterArt from "@/components/characters/CharacterArt";
import type { Character } from "@/types";

/** The sealed folder on the front page. Opening it slides out three files. */
export default function CaseFolder({ files }: { files: Character[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`folder ${open ? "is-open" : ""}`}>
      <div className="folder-back" aria-hidden="true"><span>Alabasta</span></div>
      <ul className="folder-sheets" inert={!open}>
        {files.map((file) => (
          <li key={file.id}>
            <Link href={`/character/${file.id}`}>
              <CharacterArt character={file} sizes="220px" className="aspect-square w-full" eager />
              <span>{file.codename}</span>
            </Link>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="folder-front"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="folder-title">Case file: Baroque Works</span>
        <span className="folder-seal" aria-hidden="true">BW</span>
        <span className="folder-hint">{open ? "Close the folder" : "Break the seal"}</span>
      </button>
    </div>
  );
}
