import { Badge } from "@/components/ui/badge";
import { Typography } from "@/components/ui/typography";
import {
  GAME_VERSION,
  RETRIEVED_AT,
  type CatalogWeaponLike,
  type SharpnessColor,
} from "@/features/damage";
import { MonsterTargetDialog } from "@/features/monsters/components/monster-target-dialog";
import type { HunterStatusSkill } from "@/features/builds/lib/status/hunter-status";
import { useEfrResult, type EfrTarget } from "../hooks/use-efr-result";
import { EfrModifiers } from "./efr-modifiers";
import { EfrSummary } from "./efr-summary";
import { NotModelledList } from "./not-modelled-list";
import { SharpnessSelect } from "./sharpness-select";
import { SkillUptimeTable } from "./skill-uptime-table";

export { DEFAULT_UPTIME } from "../hooks/use-efr-result";

type EfrPanelViewProps = {
  weapon: CatalogWeaponLike | null;
  skills: HunterStatusSkill[];
  target: EfrTarget | null;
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
 * The damage simulation itself — target row, then the numbers and the uptime
 * controls — driven entirely by props (rendered directly in tests).
 */
export const EfrPanelView = ({
  weapon,
  skills,
  target,
  uptimes,
  onUptime,
  sharpness,
  onSharpness,
}: EfrPanelViewProps) => {
  const { adapted, result } = useEfrResult({
    weapon,
    skills,
    target,
    uptimes,
    sharpness,
  });

  const body = (() => {
    if (!weapon)
      return <Message>Equip a weapon to see its effective damage.</Message>;
    if (!target) {
      return (
        <Message>
          Pick a target monster part to see effective damage against it.
        </Message>
      );
    }
    if (adapted && !adapted.ok) return <Message>{adapted.reason}</Message>;
    if (!result || !adapted?.ok) return null;
    return (
      <div className="flex flex-col gap-5">
        <EfrSummary result={result} />
        <EfrModifiers result={result} />
        {adapted.weapon.sharpness !== null && (
          <SharpnessSelect
            value={sharpness}
            maxSharpness={adapted.maxSharpness ?? null}
            onChange={onSharpness}
          />
        )}
        {result.skills.length > 0 && (
          <SkillUptimeTable
            rows={result.skills}
            uptimes={uptimes}
            onUptime={onUptime}
          />
        )}
        <NotModelledList items={result.notModelled} />
        <Typography className="text-[11px] leading-relaxed text-muted-foreground">
          Uptime weights each skill's bonuses linearly (0% is the skill absent,
          100% always active), so overlapping skills are treated as independent.
          Motion value is fixed at 100, quest and rage modifiers at 1, and the
          elemental attack cap is not applied. Raw and element deltas are
          leave-one-out.
        </Typography>
      </div>
    );
  })();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-border bg-secondary/40 px-4 py-3">
        <div className="min-w-0">
          <Typography
            as="div"
            className="text-[11px] uppercase tracking-[.16em] text-muted-foreground"
          >
            Target
          </Typography>
          <Typography
            as="h3"
            className="font-display text-base font-semibold tracking-wide"
          >
            {target
              ? `${target.monsterName} - ${target.partLabel}`
              : "No target selected"}
          </Typography>
        </div>
        <div className="flex items-center gap-2">
          <MonsterTargetDialog />
          <Badge variant="outline" title={`Retrieved ${RETRIEVED_AT}`}>
            Game {GAME_VERSION}
          </Badge>
        </div>
      </div>
      {body}
    </div>
  );
};
