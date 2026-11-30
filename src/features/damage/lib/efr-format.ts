/** One decimal, the precision the damage tables use. */
export const formatEfr = (value: number): string => value.toFixed(1);

/** One decimal with an explicit sign, for leave-one-out deltas. */
export const formatEfrDelta = (value: number): string =>
  `${value > 0 ? "+" : ""}${value.toFixed(1)}`;

/** 0.5 → 50, the scale uptime sliders and labels use. */
export const toPercent = (fraction: number): number =>
  Math.round(fraction * 100);

type LiveEfrInput = {
  target: { monsterName: string; partLabel: string } | null;
  /** `false` when the weapon can't be modelled (e.g. purple sharpness). */
  isModelled: boolean;
  total: number | null;
};

/** Text for the live EFR line: what it measures, and the number when there is one. */
export const liveEfrText = ({ target, isModelled, total }: LiveEfrInput) => {
  if (!target) return { label: "Choose a target to see damage", value: null };
  const where = `vs ${target.monsterName} · ${target.partLabel}`;
  if (!isModelled)
    return { label: `Damage not modelled ${where}`, value: null };
  if (total === null) return { label: where, value: null };
  return { label: `Damage per hit ${where}`, value: formatEfr(total) };
};
