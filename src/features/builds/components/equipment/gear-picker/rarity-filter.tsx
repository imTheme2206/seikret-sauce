import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ALL_RARITIES } from "@/features/builds/lib/gear/gear-picker-options";

type RarityFilterProps = {
  rarities: number[];
  value: string;
  onChange: (value: string) => void;
};

/** Narrows the item search to one rarity. */
export const RarityFilter = ({
  rarities,
  value,
  onChange,
}: RarityFilterProps) => (
  <div className="flex shrink-0 items-center gap-2">
    <span className="text-xs font-medium text-muted-foreground">Rarity</span>
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        aria-label="Filter by rarity"
        className="h-10 min-w-36 flex-1 sm:w-40"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL_RARITIES}>All rarities</SelectItem>
        {rarities.map((rarity) => (
          <SelectItem key={rarity} value={String(rarity)}>
            Rarity {rarity}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  </div>
);
