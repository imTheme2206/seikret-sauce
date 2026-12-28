import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Typography } from "@/components/ui/typography";
import { SHARPNESS_COLORS, type SharpnessColor } from "@/features/damage";
import { titleCase } from "@/features/builds/lib/weapon/weapon-rows";

const AUTO_SHARPNESS = "auto";

type SharpnessSelectProps = {
  value: SharpnessColor | null;
  /** The weapon's best colour, used when the hunter picks "Weapon max". */
  maxSharpness: SharpnessColor | null;
  onChange: (color: SharpnessColor | null) => void;
};

/** Which sharpness colour the hit lands in; defaults to the weapon's maximum. */
export const SharpnessSelect = ({
  value,
  maxSharpness,
  onChange,
}: SharpnessSelectProps) => (
  <div className="flex flex-wrap items-center gap-3">
    <Typography as="span" className="text-xs font-medium text-muted-foreground">
      Sharpness colour
    </Typography>
    <Select
      value={value ?? AUTO_SHARPNESS}
      onValueChange={(next) =>
        onChange(next === AUTO_SHARPNESS ? null : (next as SharpnessColor))
      }
    >
      <SelectTrigger size="sm" className="w-48" aria-label="Sharpness colour">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={AUTO_SHARPNESS}>
          Weapon max ({maxSharpness ?? "none"})
        </SelectItem>
        {SHARPNESS_COLORS.slice(
          0,
          maxSharpness ? SHARPNESS_COLORS.indexOf(maxSharpness) + 1 : 0,
        ).map((color) => (
          <SelectItem key={color} value={color}>
            {titleCase(color)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
    <Typography as="span" className="text-xs text-muted-foreground">
      Handicraft and Artian sharpness reinforcement do not recolour the bar.
    </Typography>
  </div>
);
