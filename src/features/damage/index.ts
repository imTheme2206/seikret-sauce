export { computeEfr } from "./engine/efr";
export type {
  Bonuses,
  EfrInput,
  EfrResult,
  EfrWeapon,
  SkillPart,
  SkillRow,
} from "./engine/efr";
export {
  NOT_MODELLED_SKILLS,
  MODELLED_SKILLS,
  SKILL_EFFECTS,
  entriesFor,
  uptimeKey,
} from "./engine/skill-effects";
export { GAME_VERSION, RETRIEVED_AT, SHARPNESS_COLORS } from "./engine/tables";
export { adaptWeapon, maxSharpnessColor } from "./engine/weapon";
export type { CatalogWeaponLike, WeaponAdaptation } from "./engine/weapon";
export type { PartMultipliers, SharpnessColor } from "./engine/types";
