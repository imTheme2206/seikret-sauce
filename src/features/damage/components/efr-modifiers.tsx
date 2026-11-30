import { Badge } from "@/components/ui/badge";
import type { EfrResult } from "@/features/damage";
import { formatEfr, toPercent } from "../lib/efr-format";
import { titleCase } from "@/features/builds/lib/weapon/weapon-rows";

type EfrModifiersProps = {
  result: EfrResult;
};

/** The hitzone and stat inputs behind the numbers, as one row of badges. */
export const EfrModifiers = ({ result }: EfrModifiersProps) => (
  <div className="flex flex-wrap items-center gap-2 text-xs">
    <Badge variant={result.weakPoint ? "default" : "outline"}>
      {result.weakPoint ? "Weak point" : "Not a weak point"}
    </Badge>
    <Badge variant="secondary">
      {titleCase(result.damageType)} hitzone {toPercent(result.hitzone)}
    </Badge>
    {result.elementHitzone !== null && (
      <Badge variant="secondary">
        Element hitzone {toPercent(result.elementHitzone)}
      </Badge>
    )}
    <Badge variant="outline">Attack {formatEfr(result.attack)}</Badge>
    <Badge variant="outline">Affinity {toPercent(result.affinity)}%</Badge>
    <Badge variant="outline">Crit x{result.critMultiplier.toFixed(3)}</Badge>
    <Badge variant="outline">EFR {formatEfr(result.efr)}</Badge>
    {result.approximate && (
      <Badge variant="destructive">Approximate (ranged)</Badge>
    )}
  </div>
);
