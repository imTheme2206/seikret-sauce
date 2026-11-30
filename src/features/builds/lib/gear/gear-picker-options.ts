import type { GearOption, GearOptionGroup } from "../../types";

/** Rarity filter value meaning "show every rarity". */
export const ALL_RARITIES = "all";

/** The option with this id, or `null` for an empty slot or an unknown id. */
export const findGearOption = (
  groups: GearOptionGroup[],
  id: string,
): GearOption | null => {
  if (!id) return null;
  for (const group of groups) {
    const match = group.options.find((option) => option.id === id);
    if (match) return match;
  }
  return null;
};

/** Distinct rarities on offer, in the order they first appear. */
export const gearOptionRarities = (groups: GearOptionGroup[]): number[] =>
  Array.from(
    new Set(
      groups.flatMap((group) =>
        group.options.flatMap((option) =>
          option.rarity === undefined ? [] : [option.rarity],
        ),
      ),
    ),
  );

/** Keeps only options of the chosen rarity, dropping groups left empty. */
export const filterGearOptionsByRarity = (
  groups: GearOptionGroup[],
  rarity: string,
): GearOptionGroup[] =>
  rarity === ALL_RARITIES
    ? groups
    : groups
        .map((group) => ({
          ...group,
          options: group.options.filter(
            (option) => option.rarity === Number(rarity),
          ),
        }))
        .filter((group) => group.options.length > 0);

/** cmdk filter: substring match over the item value and its keywords. */
export const matchesGearSearch = (
  itemValue: string,
  search: string,
  keywords: string[] = [],
): number =>
  [itemValue, ...keywords]
    .join(" ")
    .toLowerCase()
    .includes(search.toLowerCase().trim())
    ? 1
    : 0;
