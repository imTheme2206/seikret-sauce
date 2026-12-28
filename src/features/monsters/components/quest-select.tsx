import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { questsByRank } from "../lib/quest-health";
import type { MonsterQuest } from "../types";
import { QuestSummary } from "./quest-summary";

type QuestSelectProps = {
  quests: MonsterQuest[];
  /** The quest in use; null when none is picked by default. */
  value: MonsterQuest | null;
  onChange: (questId: string) => void;
};

/** Which quest the monster's HP comes from, grouped by rank. */
export const QuestSelect = ({ quests, value, onChange }: QuestSelectProps) => (
  <Select value={value?.questId ?? ""} onValueChange={onChange}>
    <SelectTrigger
      aria-label="Quest"
      className="min-h-12 w-full py-1 data-[size=default]:h-auto sm:w-80 *:data-[slot=select-value]:line-clamp-none *:data-[slot=select-value]:block *:data-[slot=select-value]:min-w-0"
    >
      <SelectValue placeholder="Choose a quest">
        {value && <QuestSummary quest={value} />}
      </SelectValue>
    </SelectTrigger>
    <SelectContent
      position="popper"
      align="start"
      className="w-(--radix-select-trigger-width) min-w-64"
    >
      {questsByRank(quests).map((group) => (
        <SelectGroup key={group.label}>
          <SelectLabel>{group.label}</SelectLabel>
          {group.quests.map((quest) => (
            <SelectItem key={quest.questId} value={quest.questId}>
              <QuestSummary quest={quest} />
            </SelectItem>
          ))}
        </SelectGroup>
      ))}
    </SelectContent>
  </Select>
);
