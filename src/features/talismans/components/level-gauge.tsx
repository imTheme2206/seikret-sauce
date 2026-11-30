type LevelGaugeProps = {
  level: number;
  maxLevel: number;
  color: string;
};

/** Read-only version of the optimizer's level gauge: one bar per level. */
export const LevelGauge = ({ level, maxLevel, color }: LevelGaugeProps) => (
  <span className="flex shrink-0 items-center gap-[3px]" aria-hidden="true">
    {Array.from({ length: maxLevel }, (_, i) => (
      <span
        key={i}
        className={
          i < level
            ? "h-1.5 w-2 rounded-[1px]"
            : "h-1.5 w-2 rounded-[1px] bg-level-empty"
        }
        style={i < level ? { background: color } : undefined}
      />
    ))}
  </span>
);
