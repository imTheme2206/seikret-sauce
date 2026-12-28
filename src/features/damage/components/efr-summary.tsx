import { Typography } from "@/components/ui/typography";
import type { EfrResult } from "@/features/damage";
import { formatEfr } from "../lib/efr-format";

type EfrSummaryProps = {
  result: EfrResult;
  /** Monster and part the numbers are about. */
  target: string;
  /** Quest HP and the hits it takes; `null` without a quest. */
  hits: string | null;
};

const SecondaryStat = ({ label, value }: { label: string; value: number }) => (
  <div className="min-w-0 border-l border-border pl-4">
    <dt className="text-xs text-muted-foreground">{label}</dt>
    <dd className="mt-0.5 text-lg font-semibold tabular-nums">
      {formatEfr(value)}
    </dd>
  </div>
);

/** Damage per hit at motion value 100: the total leads, raw and element follow. */
export const EfrSummary = ({ result, target, hits }: EfrSummaryProps) => (
  <div className="flex flex-col gap-2">
    <dl className="flex flex-wrap items-end gap-x-6 gap-y-3 rounded-sm border border-border bg-background/45 p-3 sm:p-4">
      <div className="mr-auto min-w-0">
        <dt className="text-xs text-muted-foreground">
          Total per hit at 100 MV
        </dt>
        <dd className="font-display text-4xl font-semibold leading-none tabular-nums text-primary">
          {formatEfr(result.total)}
        </dd>
        <dd className="mt-1 font-display text-base font-semibold tracking-wide">
          {target}
        </dd>
        {hits && <dd className="mt-1 text-sm tabular-nums">{hits}</dd>}
      </div>
      <SecondaryStat label="Effective raw" value={result.effectiveRaw} />
      <SecondaryStat
        label="Effective element"
        value={result.effectiveElement}
      />
    </dl>
    {hits && (
      <Typography className="text-[11px] leading-relaxed text-muted-foreground">
        Compares builds; not a hunt time. Real attacks have different motion
        values. Solo HP, and it can vary by about 4%. Investigations and field
        hunts are not included.
      </Typography>
    )}
  </div>
);
