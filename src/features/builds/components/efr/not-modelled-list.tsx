import { Badge } from "@/components/ui/badge";
import { Typography } from "@/components/ui/typography";
import type { EfrResult } from "@/features/damage";

type NotModelledListProps = {
  items: EfrResult["notModelled"];
};

/** Skills the damage model ignores; hover a badge for the reason. */
export const NotModelledList = ({ items }: NotModelledListProps) =>
  items.length > 0 ? (
    <div className="flex flex-col gap-2">
      <Typography
        as="div"
        className="text-xs font-medium text-muted-foreground"
      >
        Not modelled (no effect on these numbers)
      </Typography>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <Badge key={item.skill} variant="outline" title={item.reason}>
            {item.skill}
          </Badge>
        ))}
      </div>
    </div>
  ) : null;
