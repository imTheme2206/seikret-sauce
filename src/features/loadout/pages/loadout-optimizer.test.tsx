import { afterEach, expect, spyOn, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import * as catalog from "@/features/skills/skill-catalog";
import * as optimizer from "../hooks/use-loadout-optimizer";
import * as saver from "../hooks/use-save-optimizer-result";
import type { SearchedInputs } from "../hooks/use-search-sets";
import { LoadoutOptimizer } from "./loadout-optimizer";

let spies: { mockRestore: () => void }[] = [];
afterEach(() => spies.forEach((spy) => spy.mockRestore()));

test("saving and highlighting are wired to the searched inputs", () => {
  const searched: SearchedInputs = {
    selected: {},
    weapon: { set: "Gore", group: null },
  };
  const useController = optimizer.useLoadoutOptimizer;
  const useSaver = spyOn(saver, "useSaveOptimizerResult").mockImplementation(
    () => ({
      isSignedIn: true,
      isBusy: false,
      saveStateFor: () => ({ isSaving: false }),
      saveResult: async () => {},
      saveCopy: async () => {},
    }),
  );
  spies = [
    useSaver,
    spyOn(catalog, "useSkillCatalog").mockImplementation(
      () =>
        ({ isLoading: true }) as ReturnType<typeof catalog.useSkillCatalog>,
    ),
    // The current selection differs from what was searched.
    spyOn(optimizer, "useLoadoutOptimizer").mockImplementation((args) => ({
      ...useController(args),
      selected: {},
      weaponSkills: { set: "Rey", group: null },
      searched,
      requestedNames: new Set(["Searched Skill"]),
      status: "success",
      expanded: new Set([0]),
      results: [
        {
          armorNames: [],
          rarities: [],
          skills: { "Searched Skill": 1, "Other Skill": 1 },
          setSkills: {},
          groupSkills: {},
          decoNames: [],
          freeSlots: [],
          slots: [],
          defense: 0,
          elementalDefenses: {
            fire: 0,
            water: 0,
            thunder: 0,
            ice: 0,
            dragon: 0,
          },
        },
      ],
    })),
  ];

  const html = renderToStaticMarkup(<LoadoutOptimizer />);

  expect(useSaver).toHaveBeenLastCalledWith(searched);
  expect(html.match(/Requested: /g)).toHaveLength(1);
});
