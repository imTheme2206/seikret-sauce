import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import type { LoadoutOptimizerController } from "../../hooks/use-loadout-optimizer";
import { WeaponSelector } from "./weapon-selector";

test("both weapon selects are described by the Gogma help text", () => {
  const html = renderToStaticMarkup(
    <WeaponSelector
      controller={
        {
          weaponBonusOptions: { set: [], group: [] },
          weaponSkills: { set: null, group: null },
        } as unknown as LoadoutOptimizerController
      }
    />,
  );
  const id = html.match(/id="([^"]+)"[^>]*>Each counts as one piece/)![1]!;
  expect(html.split(`aria-describedby="${id}"`)).toHaveLength(3);
});
