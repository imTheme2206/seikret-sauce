import ArmsSVG from "@/components/gear/glyphs/ArmsSvg";
import ChestSVG from "@/components/gear/glyphs/ChestSvg";
import HeadSVG from "@/components/gear/glyphs/HeadSvg";
import LegsSVG from "@/components/gear/glyphs/LegsSvg";
import TalismanSVG from "@/components/gear/glyphs/TalismanSvg";
import WaistSVG from "@/components/gear/glyphs/WaistSvg";
import type { EquipmentPosition } from "@/lib/game/mh-wilds";

const GLYPHS: Record<EquipmentPosition, (color: string) => React.ReactNode> = {
  head: (color) => <HeadSVG color={color} />,
  chest: (color) => <ChestSVG color={color} />,
  arms: (color) => <ArmsSVG color={color} />,
  waist: (color) => <WaistSVG color={color} />,
  legs: (color) => <LegsSVG color={color} />,
  talisman: (color) => <TalismanSVG color={color} />,
};

type SlotIconProps = {
  position: EquipmentPosition;
  color: string;
  size?: number;
};

/**
 * Equipment-position glyph (head / chest / arms / waist / legs / talisman),
 * shared by the Loadout Optimizer result chips and the Builds gear rows so a
 * position looks the same wherever it appears.
 */
export const SlotIcon = ({ position, color, size = 11 }: SlotIconProps) => {
  return (
    <span className="block shrink-0" style={{ width: size, height: size }}>
      {GLYPHS[position](color)}
    </span>
  );
};
