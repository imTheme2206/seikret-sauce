import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { withReinforcement } from "@/features/builds/lib/artian/artian";
import type {
  ArtianCustomization,
  ArtianReinforcementLevel,
  ArtianReinforcementType,
  EditorArtianPanel,
} from "@/features/builds/types";
import { titleCase } from "@/features/builds/lib/weapon/weapon-rows";
import { NONE } from "./constants";

type ReinforcementRowProps = {
  index: number;
  panel: EditorArtianPanel;
  onChange: (config: ArtianCustomization) => void;
};

const reinforcementLabel = (type: ArtianReinforcementType): string =>
  type === "ammo" ? "Ammo capacity" : `${titleCase(type)} boost`;

/** One reinforcement slot: its type, then its level (plain Artian weapons only roll level I). */
export const ReinforcementRow = ({
  index,
  panel,
  onChange,
}: ReinforcementRowProps) => {
  const current = panel.config.reinforcements[index] ?? null;
  const levels = current ? panel.levels[current.type] : [];

  const selectType = (value: string) => {
    if (value === NONE) {
      onChange(withReinforcement(panel.config, index, null));
      return;
    }
    const type = value as ArtianReinforcementType;
    const options = panel.levels[type];
    const level: ArtianReinforcementLevel =
      current && options.includes(current.level)
        ? current.level
        : (options[0] ?? "I");
    onChange(withReinforcement(panel.config, index, { type, level }));
  };

  const selectLevel = (value: string) => {
    if (!current) return;
    onChange(
      withReinforcement(panel.config, index, {
        type: current.type,
        level: value as ArtianReinforcementLevel,
      }),
    );
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_88px] gap-2">
      <Select value={current?.type ?? NONE} onValueChange={selectType}>
        <SelectTrigger
          aria-label={`Reinforcement ${index + 1} type`}
          className="w-full rounded-none bg-background/70"
        >
          <SelectValue placeholder="Empty" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={NONE}>Empty</SelectItem>
          {panel.reinforcementTypes.map((type) => (
            <SelectItem key={type} value={type}>
              {reinforcementLabel(type)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={current?.level ?? ""}
        onValueChange={selectLevel}
        disabled={!current}
      >
        <SelectTrigger
          aria-label={`Reinforcement ${index + 1} level`}
          className="w-full rounded-none bg-background/70"
        >
          <SelectValue placeholder="Level" />
        </SelectTrigger>
        <SelectContent>
          {levels.map((level) => (
            <SelectItem key={level} value={level}>
              {level}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};
