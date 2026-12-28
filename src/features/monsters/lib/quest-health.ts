/** Quest HP: which quest a monster's HP is read from, and how it is shown. */

import type { MonsterQuest } from "../types";

const hardestFirst = (a: MonsterQuest, b: MonsterQuest): number =>
  b.stars - a.stars || b.health - a.health;

const RANKS = [
  { rank: "high", label: "High Rank" },
  { rank: "low", label: "Low Rank" },
] as const;

const VARIANT_LABELS: Record<MonsterQuest["variant"], string> = {
  normal: "",
  tempered: " Tempered",
  "arch-tempered": " Arch-tempered",
};

/**
 * The quests this app can show. Apply where the API data comes in, so a rank or
 * variant added later is never picked by default or half labelled.
 */
export const knownQuests = (quests: MonsterQuest[]): MonsterQuest[] =>
  quests.filter(
    (quest) =>
      RANKS.some(({ rank }) => rank === quest.rank) &&
      Object.hasOwn(VARIANT_LABELS, quest.variant),
  );

/** High Rank then Low Rank, hardest first in each; an empty rank is left out. */
export const questsByRank = (quests: MonsterQuest[]) =>
  RANKS.flatMap(({ rank, label }) => {
    const inRank = quests
      .filter((quest) => quest.rank === rank)
      .sort(hardestFirst);
    return inRank.length > 0 ? [{ label, quests: inRank }] : [];
  });

/**
 * The hardest tempered quest, or else the hardest normal one. Arch-tempered is
 * only ever chosen by hand.
 */
export const defaultQuest = (quests: MonsterQuest[]): MonsterQuest | null => {
  const sorted = [...quests].sort(hardestFirst);
  return (
    sorted.find((quest) => quest.variant === "tempered") ??
    sorted.find((quest) => quest.variant === "normal") ??
    null
  );
};

/** The chosen quest if the monster has it, else the default. */
export const selectedQuest = (
  quests: MonsterQuest[],
  questId: string | null,
): MonsterQuest | null =>
  quests.find((quest) => quest.questId === questId) ?? defaultQuest(quests);

export const formatHealth = (health: number): string =>
  `${health.toLocaleString("en-US")} HP`;

/** e.g. "9★ Tempered · 39,600 HP". */
export const questLabel = ({ stars, variant, health }: MonsterQuest): string =>
  `${stars}★${VARIANT_LABELS[variant]} · ${formatHealth(health)}`;
