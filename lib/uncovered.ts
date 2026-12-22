"use client";

import { useCallback, useSyncExternalStore } from "react";

const KEY = "baroque-uncovered";
const listeners = new Set<() => void>();
let memory = "";

function read() {
  try {
    return window.localStorage.getItem(KEY) ?? memory;
  } catch {
    return memory; // Storage can be blocked. The page still works for this visit.
  }
}

function write(ids: string[]) {
  memory = ids.join(",");
  try {
    window.localStorage.setItem(KEY, memory);
  } catch {}
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** Remembers which real names this visitor has uncovered. */
export function useUncovered() {
  const saved = useSyncExternalStore(subscribe, read, () => "");
  const ids = saved ? saved.split(",") : [];
  const uncover = useCallback((...next: string[]) => {
    const current = read().split(",").filter(Boolean);
    const merged = [...new Set([...current, ...next])];
    if (merged.length !== current.length) write(merged);
  }, []);
  const coverAll = useCallback(() => write([]), []);
  return { ids, uncover, coverAll };
}
