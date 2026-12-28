import { formatHealth } from "@/features/monsters/lib/quest-health";

/** One decimal, the precision the damage tables use. */
export const formatEfr = (value: number): string => value.toFixed(1);

/** One decimal with an explicit sign, for leave-one-out deltas. */
export const formatEfrDelta = (value: number): string =>
  `${value > 0 ? "+" : ""}${value.toFixed(1)}`;

/** 0.5 → 50, the scale uptime sliders and labels use. */
export const toPercent = (fraction: number): number =>
  Math.round(fraction * 100);

/**
 * How far the hits go against a quest's HP, from the unrounded total. `null`
 * when no hit does damage.
 */
export const hitsLine = (
  health: number,
  total: number,
  partLabel: string,
): string | null => {
  if (total <= 0) return null;
  const hits = Math.ceil(health / total);
  return `${formatHealth(health)} · about ${hits.toLocaleString("en-US")} ${hits === 1 ? "hit" : "hits"} at 100 MV on ${partLabel}`;
};

type LiveEfrInput = {
  target: { monsterName: string; parts: unknown[] } | null;
  /** The part the number is about, when there is one. */
  partLabel: string | null;
  /** `false` when the weapon can't be modelled (e.g. purple sharpness). */
  isModelled: boolean;
  total: number | null;
  /** State of a chosen monster that has no data yet. */
  isLoading?: boolean;
  isError?: boolean;
};

const OPEN = "Open the damage simulation";

/** Text for the live EFR line: what it measures, on which part, and the number. */
export const liveEfrText = ({
  target,
  partLabel,
  isModelled,
  total,
  isLoading = false,
  isError = false,
}: LiveEfrInput) => {
  if (!target) {
    return {
      label: isError
        ? "Monster data unavailable"
        : isLoading
          ? "Loading monster data"
          : "Choose a monster to see damage",
      detail: OPEN,
      value: null,
    };
  }
  const where = `vs ${target.monsterName}`;
  if (target.parts.length === 0) {
    return { label: where, detail: "No hitzone data yet", value: null };
  }
  if (!isModelled) {
    return { label: `Damage not modelled ${where}`, detail: OPEN, value: null };
  }
  if (total === null || !partLabel) {
    return { label: where, detail: OPEN, value: null };
  }
  return {
    label: `Damage per hit ${where}`,
    detail: `${partLabel} · at 100 MV`,
    value: formatEfr(total),
  };
};
