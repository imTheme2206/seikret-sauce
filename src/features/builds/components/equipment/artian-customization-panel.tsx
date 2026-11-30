import { Badge } from "@/components/ui/badge";
import { Typography } from "@/components/ui/typography";
import { completeArtianBonusParts } from "../../lib/artian/artian";
import { artianFamilyLabel } from "../../lib/artian/artian-labels";
import type {
  ArtianCustomization,
  ArtianElement,
  EditorArtianPanel,
} from "../../types";
import { ArtianField } from "./artian/artian-field";
import { ElementField } from "./artian/element-field";
import { InfusionToggle } from "./artian/infusion-toggle";
import { PartSplitSlider } from "./artian/part-split-slider";
import { ReinforcementRow } from "./artian/reinforcement-row";
import { BonusPair, type BonusOption } from "./weapon-bonus-row";

type ArtianCustomizationPanelProps = {
  panel: EditorArtianPanel;
  setBonusId: string | null;
  groupBonusId: string | null;
  setBonusOptions: BonusOption[];
  groupBonusOptions: BonusOption[];
  onChange: (config: ArtianCustomization) => void;
  onBonus: (
    kind: "setBonusId" | "groupBonusId",
    bonusId: string | null,
  ) => void;
};

/** Changing the element drops the picks that only made sense with the old one. */
const withElement = (
  config: ArtianCustomization,
  element: ArtianElement | null,
): ArtianCustomization => ({
  ...config,
  element,
  elementInfusion: element === null ? false : config.elementInfusion,
  reinforcements:
    element === null
      ? config.reinforcements.filter((item) => item.type !== "element")
      : config.reinforcements,
});

/**
 * The in-game Artian / Gogma Artian customization under the weapon row: element,
 * the Artian bonus of each forged part, element infusion and the reinforcements
 * (levels I / II / III / EX on a Gogma Artian), plus a Gogma Artian's rolled Set
 * and Group Bonus. The derived stats it produces are shown in the weapon's own
 * stat block; the rules behind them come from the backend (ADR-0014).
 */
export const ArtianCustomizationPanel = ({
  panel,
  setBonusId,
  groupBonusId,
  setBonusOptions,
  groupBonusOptions,
  onChange,
  onBonus,
}: ArtianCustomizationPanelProps) => {
  const { config } = panel;
  const changeConfig = (next: ArtianCustomization) =>
    onChange(completeArtianBonusParts(next));

  return (
    <section
      aria-label="Artian settings"
      className="space-y-4 rounded-sm border border-border p-4"
    >
      <div className="flex flex-wrap items-center gap-2">
        <img
          src="/images/artian-part.webp"
          alt=""
          aria-hidden="true"
          className="size-5 object-contain"
        />
        <Typography as="h3" className="text-sm font-semibold text-foreground">
          Artian settings
        </Typography>
        <Badge variant="secondary">{artianFamilyLabel(panel)}</Badge>
        {panel.sharpnessBonus > 0 && (
          <Badge variant="outline">Sharpness +{panel.sharpnessBonus}</Badge>
        )}
        {panel.ammoBonus > 0 && (
          <Badge variant="outline">Ammo +{panel.ammoBonus}</Badge>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <ElementField
            value={config.element}
            elements={panel.elements}
            onChange={(element) => changeConfig(withElement(config, element))}
          />
          <InfusionToggle
            checked={config.elementInfusion}
            canInfuse={panel.canInfuse}
            onChange={(elementInfusion) =>
              changeConfig({ ...config, elementInfusion })
            }
          />
        </div>
        <PartSplitSlider
          attackParts={config.attackParts}
          affinityParts={config.affinityParts}
          onChange={(split) => changeConfig({ ...config, ...split })}
        />
      </div>

      <ArtianField label={`Reinforcements (max ${panel.maxReinforcements})`}>
        <div className="space-y-2">
          {Array.from({ length: panel.maxReinforcements }, (_, index) => (
            <ReinforcementRow
              key={index}
              index={index}
              panel={panel}
              onChange={changeConfig}
            />
          ))}
        </div>
      </ArtianField>

      {panel.family === "gogma" && (
        <BonusPair
          setBonusId={setBonusId}
          groupBonusId={groupBonusId}
          setBonusOptions={setBonusOptions}
          groupBonusOptions={groupBonusOptions}
          onChange={onBonus}
          placeholderPrefix="Choose a"
        />
      )}

      {panel.issue && (
        <Typography role="alert" className="text-sm text-destructive">
          {panel.issue}
        </Typography>
      )}
    </section>
  );
};
