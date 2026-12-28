import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Typography } from "@/components/ui/typography";
import type { SkillRow } from "@/features/damage";
import { toPercent } from "../lib/efr-format";
import { DEFAULT_UPTIME } from "../hooks/use-efr-result";

type SkillUptimeCellProps = {
  row: SkillRow;
  uptimes: Record<string, number>;
  onUptime: (key: string, uptime: number) => void;
};

/** "Agitator uptime (boss enraged)" — names which condition a slider controls. */
const sliderLabel = (skill: string, key: string): string =>
  `${skill} uptime${key.includes("/") ? ` (${key.split("/")[1]})` : ""}`;

/** One slider per conditional part of a skill; always-on parts get a badge. */
export const SkillUptimeCell = ({
  row,
  uptimes,
  onUptime,
}: SkillUptimeCellProps) => (
  <div className="flex min-w-48 flex-col items-start gap-2 *:w-full *:data-[slot=badge]:w-fit">
    {row.parts.map((part) => {
      if (part.condition === null) {
        return (
          <Badge key={part.key} variant="secondary">
            {part.applies ? "Always on" : part.inactiveReason}
          </Badge>
        );
      }
      const percent = toPercent(uptimes[part.key] ?? DEFAULT_UPTIME);
      return (
        <div key={part.key} className="flex flex-col gap-1">
          <Typography as="span" className="text-[11px] text-muted-foreground">
            {part.condition}
          </Typography>
          <div className="flex items-center gap-2">
            <Slider
              min={0}
              max={100}
              step={5}
              value={[percent]}
              onValueChange={([value]) =>
                onUptime(part.key, (value ?? 0) / 100)
              }
              disabled={!part.applies}
              // The thumb is the element with the slider role.
              thumbProps={{ "aria-label": sliderLabel(row.skill, part.key) }}
            />
            <Typography
              as="span"
              className="w-10 text-right text-xs tabular-nums"
            >
              {percent}%
            </Typography>
          </div>
          {!part.applies && (
            <Typography as="span" className="text-[11px] text-muted-foreground">
              {part.inactiveReason}
            </Typography>
          )}
        </div>
      );
    })}
  </div>
);
