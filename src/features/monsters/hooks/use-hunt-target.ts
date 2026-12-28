import { useSyncExternalStore } from "react";
import {
  loadWorkingTarget,
  saveWorkingTarget,
  type HuntTarget,
} from "@/features/builds/lib/draft/working-build";

/**
 * The hunter's chosen target, persisted with the Working Build
 * (`working-build.ts`). A tiny module-level store so every reader (the hitzone
 * page, the damage simulation) sees the same selection and updates together;
 * localStorage stays the source of truth across reloads.
 */

type Listener = () => void;

let current: HuntTarget | null | undefined;
const listeners = new Set<Listener>();

const read = (): HuntTarget | null => {
  if (current === undefined) current = loadWorkingTarget();
  return current;
};

const write = (next: HuntTarget | null): void => {
  current = next;
  saveWorkingTarget(next);
  for (const listener of listeners) listener();
};

const subscribe = (listener: Listener): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/**
 * The target after choosing a monster. A different monster drops the part and
 * the quest: both belong to one monster.
 */
export const withMonster = (
  target: HuntTarget | null,
  monsterId: string | null,
): HuntTarget | null => {
  if (!monsterId) return null;
  return target?.monsterId === monsterId ? target : { monsterId, partId: null };
};

/** The target after pinning a part, or going back to the best one with `null`. */
export const withPart = (
  target: HuntTarget | null,
  partId: string | null,
): HuntTarget | null => target && { ...target, partId };

/** The target after choosing which quest the monster's HP comes from. */
export const withQuest = (
  target: HuntTarget | null,
  questId: string,
): HuntTarget | null => target && { ...target, questId };

/** Raw stored selection; ids may refer to catalog entries that no longer exist. */
export const useHuntTarget = () => {
  const target = useSyncExternalStore(subscribe, read, () => null);

  return {
    target,
    selectMonster: (monsterId: string | null) =>
      write(withMonster(read(), monsterId)),
    selectPart: (partId: string | null) => write(withPart(read(), partId)),
    selectQuest: (questId: string) => write(withQuest(read(), questId)),
  };
};
