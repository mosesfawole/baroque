"use client";

import { useEffect } from "react";
import { useUncovered } from "@/lib/uncovered";

/** Opening someone's file uncovers their name everywhere else too. */
export default function MarkUncovered({ id }: { id: string }) {
  const { uncover } = useUncovered();
  useEffect(() => uncover(id), [id, uncover]);
  return null;
}
