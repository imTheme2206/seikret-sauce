import type {
  ArtianCustomization,
  ArtianReinforcement,
  EditorArtianPanel,
} from "../../types";
import { titleCase } from "../weapon/weapon-rows";

type ArtianFamily = Pick<EditorArtianPanel, "family" | "focus" | "tier">;

/** "Gogma Artian · Affinity Focus" or "Artian · Rarity 8". */
export const artianFamilyLabel = ({
  family,
  focus,
  tier,
}: ArtianFamily): string =>
  family === "gogma"
    ? `Gogma Artian · ${titleCase(focus ?? "")} Focus`
    : `Artian · Rarity ${tier}`;

/** "Attack EX", "Affinity III", "Ammo capacity I" — one rolled reinforcement. */
export const reinforcementText = ({
  type,
  level,
}: ArtianReinforcement): string =>
  `${type === "ammo" ? "Ammo capacity" : titleCase(type)} ${level}`;

type ArtianConfigLabelInput = {
  config: ArtianCustomization;
  sharpnessBonus?: number;
  ammoBonus?: number;
};

/**
 * The configured parts of an Artian roll as short labels, in the order the
 * in-game forge lists them. Empty choices produce no label.
 */
export const artianConfigLabels = ({
  config,
  sharpnessBonus = 0,
  ammoBonus = 0,
}: ArtianConfigLabelInput): string[] => [
  ...(config.element
    ? [
        `${titleCase(config.element)}${config.elementInfusion ? " (infused)" : ""}`,
      ]
    : []),
  ...(config.attackParts > 0 ? [`Attack parts ${config.attackParts}`] : []),
  ...(config.affinityParts > 0
    ? [`Affinity parts ${config.affinityParts}`]
    : []),
  ...config.reinforcements.map(reinforcementText),
  ...(sharpnessBonus > 0 ? [`Sharpness +${sharpnessBonus}`] : []),
  ...(ammoBonus > 0 ? [`Ammo +${ammoBonus}`] : []),
];
