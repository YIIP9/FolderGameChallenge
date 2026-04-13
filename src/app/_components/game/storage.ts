import type { Encounter } from "./encounters";

export const SAVE_KEY = "folder-game-challenge-link-inspector-v3";

export type SavePayload = {
  dayIndex: number;
  encounterIndex: number;
  score: number;
  decisions: { encounterId: string; action: "open" | "reject"; correct: boolean }[];
};

export function loadSave(): SavePayload | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as SavePayload;
    if (
      typeof data.dayIndex !== "number" ||
      typeof data.encounterIndex !== "number" ||
      typeof data.score !== "number" ||
      !Array.isArray(data.decisions)
    ) {
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

export function writeSave(payload: SavePayload) {
  if (typeof window === "undefined") return;
  localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
}

export function clearSave() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(SAVE_KEY);
}

export function buildInitialSave(): SavePayload {
  return {
    dayIndex: 0,
    encounterIndex: 0,
    score: 0,
    decisions: [],
  };
}

export function isSaveValidForEncounters(
  save: SavePayload,
  days: Encounter[][],
): boolean {
  const day = days[save.dayIndex];
  if (!day) return false;
  if (save.encounterIndex < 0 || save.encounterIndex > day.length) return false;
  return true;
}
