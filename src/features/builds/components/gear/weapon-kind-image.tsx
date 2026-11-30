import { cn } from "@/lib/utils";
import { weaponKindConfig } from "../../config";
import type { WeaponKind } from "../../types";

type WeaponKindImageProps = {
  kind: WeaponKind;
  className?: string;
};

/** The in-game silhouette for a weapon type; decorative beside its label. */
export const WeaponKindImage = ({ kind, className }: WeaponKindImageProps) => (
  <img
    src={weaponKindConfig(kind).image}
    alt=""
    aria-hidden="true"
    className={cn("size-6 object-contain", className)}
  />
);
