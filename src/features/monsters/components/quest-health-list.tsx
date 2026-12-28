import { Typography } from "@/components/ui/typography";
import { questsByRank } from "../lib/quest-health";
import type { MonsterQuest } from "../types";
import { QuestSummary } from "./quest-summary";

/** Every quest's solo HP for the monster, by rank, hardest first. */
export const QuestHealthList = ({ quests }: { quests: MonsterQuest[] }) => (
  <section className="flex flex-col gap-3">
    <Typography as="h3" className="text-sm font-semibold">
      Quest HP
    </Typography>
    {questsByRank(quests).map((group) => (
      <div key={group.label} className="flex flex-col gap-2">
        <Typography
          as="h4"
          className="text-xs font-medium text-muted-foreground"
        >
          {group.label}
        </Typography>
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {group.quests.map((quest) => (
            <li
              key={quest.questId}
              className="rounded-sm border border-border bg-background/45 px-3 py-2 text-sm"
            >
              <QuestSummary quest={quest} />
            </li>
          ))}
        </ul>
      </div>
    ))}
  </section>
);
