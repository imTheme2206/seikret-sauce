import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import type { SnapshotWeapon } from "../../types";
import { EquippedWeaponCell, EquippedWeaponRow } from "./equipped-weapon-row";

const bonusOnly: SnapshotWeapon = {
  weaponId: null,
  setBonus: { bonusId: "s", name: "Gore Tyranny", kind: "set" },
  groupBonus: { bonusId: "g", name: "Alluring Pelt", kind: "group" },
};

describe.each([
  ["row", EquippedWeaponRow],
  ["compact cell", EquippedWeaponCell],
] as const)("read-only weapon %s", (_label, Component) => {
  const render = (weapon: SnapshotWeapon | null) =>
    renderToStaticMarkup(<Component weapon={weapon} />);

  test("says a bonus-only weapon needs a Gogma Artian", () => {
    const html = render(bonusOnly);
    expect(html).toContain("Needs a Gogma Artian weapon");
    expect(html).toContain("Gore Tyranny");
    expect(html).toContain("Alluring Pelt");
    expect(html).not.toContain("Bonuses only");
  });

  test("is unchanged with neither weapon nor bonuses", () => {
    const html = render(null);
    expect(html).not.toContain("Needs a Gogma");
    expect(html).toContain("No bonus");
  });
});
