import { SpecialEffectIcon } from "@/components/gear/stat-icons";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SPECIAL_EFFECT_BY_KEY } from "@/lib/game/mh-wilds";
import type { ArtianElement } from "@/features/builds/types";
import { titleCase } from "@/features/builds/lib/weapon/weapon-rows";
import { ArtianField } from "./artian-field";
import { NONE } from "./constants";

type ElementFieldProps = {
  value: ArtianElement | null;
  elements: ArtianElement[];
  onChange: (element: ArtianElement | null) => void;
};

/** The Artian's element, each option in its in-game colour. */
export const ElementField = ({
  value,
  elements,
  onChange,
}: ElementFieldProps) => (
  <ArtianField label="Element">
    <Select
      value={value ?? NONE}
      onValueChange={(next) =>
        onChange(next === NONE ? null : (next as ArtianElement))
      }
    >
      <SelectTrigger
        aria-label="Artian element"
        className="w-full rounded-none bg-background/70"
      >
        <SelectValue placeholder="No element" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={NONE}>No element</SelectItem>
        {elements.map((element) => (
          <SelectItem
            key={element}
            value={element}
            textValue={titleCase(element)}
          >
            <span
              className="flex items-center gap-2"
              style={{ color: SPECIAL_EFFECT_BY_KEY[element].color }}
            >
              <SpecialEffectIcon effect={SPECIAL_EFFECT_BY_KEY[element]} />
              {titleCase(element)}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  </ArtianField>
);
