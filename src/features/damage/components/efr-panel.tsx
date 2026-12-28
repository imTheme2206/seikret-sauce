import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Typography } from "@/components/ui/typography";
import {
  GAME_VERSION,
  RETRIEVED_AT,
  type CatalogWeaponLike,
  type SharpnessColor,
} from "@/features/damage";
import { QuestSelect } from "@/features/monsters/components/quest-select";
import type { HunterStatusSkill } from "@/features/builds/lib/status/hunter-status";
import { useEfrResult, type EfrTarget } from "../hooks/use-efr-result";
import { hitsLine } from "../lib/efr-format";
import { EfrModifiers } from "./efr-modifiers";
import { EfrSummary } from "./efr-summary";
import { NotModelledList } from "./not-modelled-list";
import { PartDamageTable } from "./part-damage-table";
import { SharpnessSelect } from "./sharpness-select";
import { SkillUptimeTable } from "./skill-uptime-table";

export { DEFAULT_UPTIME } from "../hooks/use-efr-result";

type EfrPanelViewProps = {
  weapon: CatalogWeaponLike | null;
  skills: HunterStatusSkill[];
  target: EfrTarget | null;
  /** The monster picker shown above the numbers. */
  picker: React.ReactNode;
  isLoadingTarget?: boolean;
  targetError?: boolean;
  onSelectPart: (partId: string | null) => void;
  onSelectQuest: (questId: string) => void;
  uptimes: Record<string, number>;
  onUptime: (key: string, uptime: number) => void;
  sharpness: SharpnessColor | null;
  onSharpness: (color: SharpnessColor | null) => void;
};

const Message = ({ children }: React.PropsWithChildren) => (
  <Typography className="py-2 text-sm text-muted-foreground">
    {children}
  </Typography>
);

/**
 * The damage simulation itself (monster picker, headline, every part, then the
 * assumptions behind the numbers) driven entirely by props, so tests render it
 * directly.
 */
export const EfrPanelView = ({
  weapon,
  skills,
  target,
  picker,
  isLoadingTarget = false,
  targetError = false,
  onSelectPart,
  onSelectQuest,
  uptimes,
  onUptime,
  sharpness,
  onSharpness,
}: EfrPanelViewProps) => {
  const {
    adapted,
    ranking,
    labels,
    isPinned,
    partId,
    partLabel,
    result,
    quest,
  } = useEfrResult({ weapon, skills, target, uptimes, sharpness });

  const body = (() => {
    if (!weapon)
      return <Message>Equip a weapon to see its effective damage.</Message>;
    if (!target) {
      if (targetError)
        return <Message>Could not load monster data. Try again later.</Message>;
      return isLoadingTarget ? (
        <Skeleton className="h-64 w-full rounded-sm" aria-busy="true" />
      ) : (
        <Message>
          Choose a monster to see this build's damage on each of its parts.
        </Message>
      );
    }
    if (target.parts.length === 0)
      return <Message>No hitzone data for this monster yet.</Message>;
    if (adapted && !adapted.ok) return <Message>{adapted.reason}</Message>;
    if (!ranking || !result || !adapted?.ok) return null;
    return (
      <>
        <EfrSummary
          result={result}
          target={`${target.monsterName} · ${partLabel}`}
          hits={
            quest && partLabel
              ? hitsLine(quest.health, result.total, partLabel)
              : null
          }
        />
        <PartDamageTable
          ranking={ranking}
          labels={labels}
          shownPartId={partId}
          isPinned={isPinned}
          onSelectPart={onSelectPart}
          element={adapted.weapon.element?.name ?? null}
        />
        {adapted.weapon.sharpness !== null && (
          <SharpnessSelect
            // A stored override can outrank the weapon swapped in since.
            value={sharpness && adapted.weapon.sharpness}
            maxSharpness={adapted.maxSharpness}
            onChange={onSharpness}
          />
        )}
        <EfrModifiers result={result} />
        {result.skills.length > 0 && (
          <SkillUptimeTable
            rows={result.skills}
            uptimes={uptimes}
            onUptime={onUptime}
          />
        )}
        <NotModelledList items={result.notModelled} />
        <Typography className="text-[11px] leading-relaxed text-muted-foreground">
          These numbers leave out the enrage bonus (monsters usually take 1.1x
          damage while enraged), the extra damage on Zoh Shia's scarred shells,
          quest modifiers and the elemental attack cap. They use motion value
          100, so the best part can differ for low motion value attacks. Uptime
          is how much of the time a skill is active, and skills are counted
          independently. Each skill's Raw and Element show what it adds.
        </Typography>
        {/* Covers the skill effects only; quest HP has its own version. */}
        <Badge variant="outline" title={`Retrieved ${RETRIEVED_AT}`}>
          Skill data {GAME_VERSION}
        </Badge>
      </>
    );
  })();

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        {picker}
        {target && target.quests.length > 0 && (
          <QuestSelect
            quests={target.quests}
            value={quest}
            onChange={onSelectQuest}
          />
        )}
      </div>
      {body}
    </div>
  );
};
