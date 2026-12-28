import { questLabel } from "../lib/quest-health";
import type { MonsterQuest } from "../types";

/** A quest in three lines: tier and HP, its name, and whether it is shared. */
export const QuestSummary = ({ quest }: { quest: MonsterQuest }) => (
  <span className="flex min-w-0 flex-col text-left whitespace-normal">
    <span className="font-medium tabular-nums">{questLabel(quest)}</span>
    <span className="text-xs text-muted-foreground">{quest.name}</span>
    {quest.multiMonster && (
      <span className="text-xs text-muted-foreground">Multi-monster quest</span>
    )}
  </span>
);
