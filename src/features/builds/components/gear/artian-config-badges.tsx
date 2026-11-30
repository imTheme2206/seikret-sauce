import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { artianConfigLabels } from "../../lib/artian/artian-labels";
import type { ArtianCustomization } from "../../types";

type ArtianConfigBadgesProps = {
  config: ArtianCustomization;
  /** Leading, emphasised badge — usually the Artian family label. */
  family?: string;
  sharpnessBonus?: number;
  ammoBonus?: number;
  className?: string;
};

/** A saved Artian / Gogma Artian roll as one row of badges. */
export const ArtianConfigBadges = ({
  config,
  family,
  sharpnessBonus,
  ammoBonus,
  className,
}: ArtianConfigBadgesProps) => {
  const labels = artianConfigLabels({ config, sharpnessBonus, ammoBonus });

  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {family && <Badge variant="secondary">{family}</Badge>}
      {labels.map((label, index) => (
        <Badge key={`${label}-${index}`} variant="outline">
          {label}
        </Badge>
      ))}
      {!family && labels.length === 0 && (
        <span className="text-xs text-muted-foreground">
          Base roll, nothing configured
        </span>
      )}
    </div>
  );
};
