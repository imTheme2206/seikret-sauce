import { afterEach, beforeEach, describe, expect, spyOn, test } from "bun:test";
import * as customWeapons from "@/features/custom-weapons/hooks/use-custom-weapons";
import * as talismans from "@/features/talismans/hooks/use-talismans";
import * as router from "@tanstack/react-router";
import * as toasts from "@/hooks/use-toast";
import { renderToStaticMarkup } from "react-dom/server";
import { mountHook } from "../../__fixtures__/mount-hook";
import { EquipmentSection } from "../../components/editor/equipment-section";
import { EMPTY_DRAFT } from "../../config";
import * as workingBuild from "../../lib/draft/working-build";
import { toCreateBody } from "../../lib/utils";
import type {
  BuildDraft,
  CreateBuildBody,
  SavedBuild,
  Weapon,
} from "../../types";
import * as buildApi from "../use-build-api";
import * as catalogHook from "../use-catalog";
import * as savedBuild from "../use-saved-build";
import { useBuildEditor } from "./use-build-editor";

const weapon = (id: string, name: string, family?: "gogma") =>
  ({
    id,
    name,
    kind: "great-sword",
    rarity: 8,
    damage: { raw: 100, display: 480 },
    affinity: 0,
    specials: [],
    sharpness: null,
    slots: [],
    skills: [],
    artian: family ? { family, tier: 8, focus: null } : null,
  }) as unknown as Weapon;

const roll = (id: string, setBonusId: string, groupBonusId: string) => ({
  id,
  userId: "u",
  name: `Roll ${id}`,
  weaponId: "gogma",
  customization: {
    element: null,
    attackParts: 0,
    affinityParts: 0,
    elementInfusion: false,
    reinforcements: [],
  },
  setBonusId,
  groupBonusId,
  createdAt: "",
});

const bonus = (id: string, name: string, kind: "set" | "group") => ({
  id,
  name,
  kind,
  icon: null,
  thresholds: [],
});

const opened: BuildDraft = {
  ...EMPTY_DRAFT,
  name: "Imported",
  composition: {
    ...EMPTY_DRAFT.composition,
    weapon: {
      ...EMPTY_DRAFT.composition.weapon,
      setBonusId: "set",
      groupBonusId: "group",
    },
  },
};
const openedWeapon = opened.composition.weapon;

const bonusRecord = (id: string, name: string, kind: "set" | "group") => ({
  bonusId: id,
  name,
  kind,
});
const savedRevision = (
  revision: number,
  groupBonus = bonusRecord("group", "Alluring Pelt", "group"),
) =>
  ({
    id: "b1",
    name: `Revision ${revision}`,
    description: null,
    isShared: false,
    revision,
    composition: {
      positions: {
        weapon: {
          weaponId: null,
          setBonus: bonusRecord("set", "Gore Tyranny", "set"),
          groupBonus,
        },
      },
    },
  }) as unknown as SavedBuild;

const catalogWeapons = [
  weapon("plain", "Iron Sword"),
  weapon("gogma", "Ostrak", "gogma"),
];

const catalogData = {
  weapons: catalogWeapons,
  armors: [],
  decorations: [],
  artianRules: undefined,
  skillCatalog: {
    response: { skills: [], bonuses: [] },
    byName: new Map(),
    bonuses: {
      set: [bonus("set", "Gore Tyranny", "set")],
      group: [
        bonus("group", "Alluring Pelt", "group"),
        bonus("other", "Other Pelt", "group"),
      ],
    },
  } as unknown as catalogHook.BuildCatalog["skillCatalog"],
};

/** What SWR holds for the Build being edited, and what a refetch returns. */
let cached: { build?: SavedBuild; error?: Error };
let refetch: () => Promise<SavedBuild | undefined>;
let replaced: { revision: number; body: CreateBuildBody }[] = [];
let catalogState: { isLoading: boolean; error: Error | null };
let customWeaponOptions: unknown;
/** Runs while a replace is in flight. */
let onReplace: () => void;
let initialDraft = opened;
let saved: customWeapons.UseCustomWeapons;
let bodies: CreateBuildBody[] = [];
let spies: { mockRestore: () => void }[] = [];

// Spies, unlike `mock.module`, are undone and so cannot reach other test files.
beforeEach(() => {
  initialDraft = opened;
  bodies = [];
  replaced = [];
  onReplace = () => {};
  cached = { build: savedRevision(1) };
  refetch = async () => savedRevision(2);
  catalogState = { isLoading: false, error: null };
  saved = {
    weapons: [roll("match", "set", "group"), roll("half", "set", "other")],
    isLoading: false,
    isValidating: false,
    error: null,
    isSignedIn: true,
    isAuthLoading: false,
    create: async () => {},
    remove: async () => {},
    retry: () => {},
  };
  spies = [
    spyOn(router, "useNavigate").mockImplementation(
      () => (async () => {}) as ReturnType<typeof router.useNavigate>,
    ),
    spyOn(router, "useBlocker").mockImplementation(
      () => ({ status: "idle" }) as never,
    ),
    spyOn(toasts, "toast").mockImplementation(() => crypto.randomUUID()),
    spyOn(workingBuild, "loadWorkingBuild").mockImplementation(
      () => initialDraft,
    ),
    spyOn(customWeapons, "useCustomWeapons").mockImplementation((options) => {
      customWeaponOptions = options;
      return saved;
    }),
    spyOn(talismans, "useTalismans").mockImplementation(
      () =>
        ({ talismans: [] }) as unknown as ReturnType<
          typeof talismans.useTalismans
        >,
    ),
    spyOn(savedBuild, "useSavedBuild").mockImplementation(
      (id) =>
        ({
          ...(id ? cached : {}),
          isLoading: false,
          reload: () => refetch(),
        }) as unknown as ReturnType<typeof savedBuild.useSavedBuild>,
    ),
    spyOn(catalogHook, "useCatalog").mockImplementation(() => ({
      ...catalogData,
      ...catalogState,
    })),
    spyOn(buildApi, "useBuildApi").mockImplementation(
      () =>
        ({
          createBuild: async (body: CreateBuildBody) => {
            bodies.push(body);
            return { id: "new" };
          },
          replaceBuild: async (
            _id: string,
            revision: number,
            body: CreateBuildBody,
          ) => {
            replaced.push({ revision, body });
            onReplace();
            return { id: "b1", revision: revision + 1 };
          },
        }) as unknown as ReturnType<typeof buildApi.useBuildApi>,
    ),
  ];
});
afterEach(() => spies.forEach((spy) => spy.mockRestore()));

type Hook = ReturnType<typeof useBuildEditor>;
const mount = (buildId?: string) => mountHook(() => useBuildEditor(buildId));
const run = (...steps: ((hook: Hook) => void)[]) => {
  const editor = mount();
  steps.forEach((step) => editor.act(step));
  return editor.current;
};
const bodyWeapon = (hook: Hook) => toCreateBody(hook.draft).composition.weapon!;

/** Text of the editor's equipment section, tags dropped. */
const markup = (...steps: ((hook: Hook) => void)[]) =>
  renderToStaticMarkup(
    <EquipmentSection
      controller={run(...steps)}
      errorRef={{ current: null }}
    />,
  ).replaceAll("&#x27;", "'");

const equipPlain = (hook: Hook) => hook.setWeapon("plain");
const unequip = (hook: Hook) => hook.setWeapon("");
const remove = (hook: Hook) => hook.removeRequirement();
const undoRemove = (hook: Hook) => hook.restoreRequirement();
const equipRoll = (id: string) => (hook: Hook) => hook.setSavedWeapon(id);

describe("editor bonus requirement", () => {
  test("opening keeps the bonuses in the request and is not an edit of its own", () => {
    const hook = run();
    expect(hook.requirement.required).toEqual({
      setBonusId: "set",
      groupBonusId: "group",
    });
    expect(bodyWeapon(hook)).toEqual(openedWeapon);
    expect("requirement" in toCreateBody(hook.draft).composition).toBe(false);
  });

  test("a normal weapon drops the bonuses, and unequipping restores them", () => {
    const equipped = run(equipPlain);
    expect(bodyWeapon(equipped)).toMatchObject({
      weaponId: "plain",
      setBonusId: null,
      groupBonusId: null,
    });
    expect(equipped.requirement.required).not.toBeNull();

    expect(bodyWeapon(run(equipPlain, unequip))).toEqual(openedWeapon);
  });

  test("unequipping with nothing equipped changes nothing", () => {
    expect(bodyWeapon(run(unequip))).toEqual(openedWeapon);
  });

  test("switching weapon type unequips and restores the bonuses", () => {
    const hook = run(equipPlain, (hook) => hook.setWeaponKind("bow"));
    expect(bodyWeapon(hook)).toEqual(openedWeapon);
    expect(hook.weaponRow.kind).toBe("bow");
  });

  test("a saved roll brings its own pair and weapon type", () => {
    const match = run(equipRoll("match"));
    expect(bodyWeapon(match)).toMatchObject({
      weaponId: "gogma",
      setBonusId: "set",
      groupBonusId: "group",
    });
    expect(match.weaponRow.kind).toBe("great-sword");

    expect(bodyWeapon(run(equipRoll("half")))).toMatchObject({
      setBonusId: "set",
      groupBonusId: "other",
    });
    expect(bodyWeapon(run(equipRoll("half"), unequip))).toEqual(openedWeapon);
  });

  test("removing clears the bonuses, and undo restores them", () => {
    const removed = run(remove);
    expect(removed.requirement.required).toBeNull();
    expect(bodyWeapon(removed)).toMatchObject({
      setBonusId: null,
      groupBonusId: null,
    });

    const restored = run(remove, undoRemove);
    expect(restored.requirement).toEqual(run().requirement);
    expect(bodyWeapon(restored)).toEqual(openedWeapon);
  });

  test("undoing a removal leaves a weapon equipped since then as it is", () => {
    const hook = run(remove, equipPlain, undoRemove);
    expect(bodyWeapon(hook).weaponId).toBe("plain");
    expect(hook.requirement.required).not.toBeNull();
    expect(bodyWeapon(run(remove, equipPlain, undoRemove, unequip))).toEqual(
      openedWeapon,
    );
  });

  test("saving sends the weapon and no requirement", async () => {
    const editor = mount();
    editor.act(equipPlain);
    await editor.actAsync((hook) => hook.save());

    expect(bodies[0]!.composition.weapon).toEqual({
      weaponId: "plain",
      decorations: [],
      setBonusId: null,
      groupBonusId: null,
      customization: null,
    });
  });
});

describe("editor weapon card", () => {
  test("lists matching saved weapons under the requirement", () => {
    const html = markup();
    expect(html).toContain("Needs a Gogma Artian weapon");
    expect(html).toContain("Gore Tyranny");
    expect(html).toContain("Alluring Pelt");
    expect(html).toContain("This loadout counts one piece of each.");
    expect(html).toContain('aria-label="Equip Roll match, Great Sword"');
    expect(html).not.toContain("Roll half");
    expect(html).toContain("Remove requirement");
    expect(html).not.toContain("Weapon bonuses");
  });

  test("says when no saved weapon matches, linking to My Weapons in a new tab", () => {
    saved.weapons = [];
    const html = markup();
    expect(html).toContain("None of your saved weapons has both.");
    expect(html).toContain('href="/custom-weapons" target="_blank"');
  });

  test("names the single required bonus", () => {
    initialDraft = {
      ...opened,
      composition: {
        ...opened.composition,
        weapon: { ...openedWeapon, setBonusId: null },
      },
    };
    saved.weapons = [];
    const html = markup();
    expect(html).toContain("None of your saved weapons has Alluring Pelt.");
    expect(html).toContain("This loadout counts one piece of it.");
  });

  test.each([
    [{ isLoading: true }, "Checking your saved weapons"],
    [{ isAuthLoading: true, isSignedIn: false }, "Checking your saved weapons"],
    [{ isSignedIn: false }, "Sign in with Discord to check"],
    [{ error: new Error("x") }, "Couldn't check your saved weapons."],
  ])("does not claim there is no match (%o)", (state, message) => {
    Object.assign(saved, state, { weapons: [] });
    const html = markup();
    expect(html).toContain(message);
    expect(html).not.toContain("None of your saved weapons");
  });

  test("warns about a weapon that lacks the bonuses, with Undo", () => {
    const html = markup(equipPlain);
    expect(html).toContain('role="status"');
    expect(html).toContain(
      "Iron Sword can't provide Gore Tyranny or Alluring Pelt. Skills that count on them may turn off. Saving with this weapon removes the requirement.",
    );
    expect(html).toContain('aria-label="Undo equipping Iron Sword"');
    expect(html).not.toContain("Remove requirement");
  });

  test("names only the bonus a saved roll lacks", () => {
    expect(markup(equipRoll("half"))).toContain(
      "Roll half can't provide Alluring Pelt. Skills that count on it",
    );
  });

  test("shows no notice for a roll that provides everything", () => {
    const html = markup(equipRoll("match"));
    expect(html).not.toContain("can't provide");
    expect(html).not.toContain("Needs a Gogma");
    expect(html).not.toContain(">Undo<");
  });

  test("offers to undo a removal", () => {
    const html = markup(remove);
    expect(html).toContain("Requirement removed.");
    expect(html).toContain('aria-label="Undo removing the requirement"');
    expect(html).not.toContain("Needs a Gogma");
  });

  test("adds nothing without a requirement", () => {
    initialDraft = EMPTY_DRAFT;
    const html = markup();
    expect(html).not.toContain("Needs a Gogma");
    expect(html).not.toContain('role="status"');
  });
});

const jewelled = (hook: Hook) =>
  hook.assignWeaponDecoration({ slotIndex: 0, decorationId: "jewel" });
const customised = (hook: Hook) =>
  hook.setWeaponCustomization({
    element: "fire",
    attackParts: 1,
    affinityParts: 0,
    elementInfusion: false,
    reinforcements: [],
  });
const undoWeapon = (hook: Hook) => hook.undoWeapon();

describe("undoing an unsuitable weapon", () => {
  test("goes back to the last fitting weapon, jewels and settings included", () => {
    const fitting = run(equipRoll("match"), jewelled, customised);
    const undone = run(
      equipRoll("match"),
      jewelled,
      customised,
      equipPlain,
      equipRoll("half"),
      equipPlain,
      undoWeapon,
    );
    expect(undone.draft.composition.weapon).toEqual(
      fitting.draft.composition.weapon,
    );
    expect(undone.draft.composition.weapon.decorations).toHaveLength(1);
    expect("fitting" in toCreateBody(undone.draft).composition).toBe(false);
  });

  test("remembers the weapon replaced directly by another saved roll", () => {
    const hook = run(
      equipRoll("match"),
      jewelled,
      equipRoll("half"),
      undoWeapon,
    );
    expect(hook.draft.composition.weapon.decorations).toHaveLength(1);
  });

  test("goes back to the bare requirement when that was the last fit", () => {
    for (const steps of [
      [equipPlain],
      [equipRoll("half")],
      [equipRoll("match"), unequip, equipPlain],
      [equipRoll("match"), (h: Hook) => h.setWeaponKind("bow"), equipPlain],
    ]) {
      expect(bodyWeapon(run(...steps, undoWeapon))).toEqual(openedWeapon);
    }
  });

  test("forgets the earlier weapon once the requirement is removed", () => {
    const hook = run(
      equipRoll("match"),
      equipPlain,
      unequip,
      remove,
      equipPlain,
      undoRemove,
      undoWeapon,
    );
    expect(bodyWeapon(hook)).toEqual(openedWeapon);
  });

  test("an equipped saved roll keeps its weapon type after unequipping", () => {
    expect(run(equipRoll("match"), unequip).weaponRow.kind).toBe("great-sword");
  });
});

describe("editing a saved build", () => {
  test("opens with its requirement and nothing unsaved", () => {
    const { current } = mount("b1");
    expect(current.requirement.required).toEqual({
      setBonusId: "set",
      groupBonusId: "group",
    });
    expect(current.draft.name).toBe("Revision 1");
    expect(current.isDirty).toBe(false);
    expect(current.isLoadingBuild).toBe(false);
  });

  test("opening a Build saved without infusion is not an edit or a conflict", () => {
    const old = savedRevision(1);
    const customization = { ...roll("old", "set", "group").customization };
    cached = {
      build: {
        ...old,
        composition: {
          positions: {
            weapon: {
              ...old.composition.positions.weapon,
              weaponId: "gogma",
              customization: {
                config: { ...customization, element: "fire" },
              },
            },
          },
        },
      } as unknown as SavedBuild,
    };
    const editor = mount("b1");
    const { current } = editor;
    expect(current.draft.composition.weapon.customization?.elementInfusion).toBe(
      true,
    );
    expect(current.isDirty).toBe(false);
    expect(current.hasRevisionConflict).toBe(false);
    expect(current.message).toBeNull();
    expect(replaced).toEqual([]);
  });

  test("saves against the revision it opened, not a newer cached one", async () => {
    const editor = mount("b1");
    editor.act((hook) => hook.patchDraft({ name: "My edit" }));
    cached = { build: savedRevision(5) };
    editor.render();
    expect(editor.current.draft.name).toBe("My edit");

    await editor.actAsync((hook) => hook.save());
    expect(replaced.map((call) => call.revision)).toEqual([1]);
  });

  test("an untouched draft takes a later revision, and only a later one", async () => {
    const editor = mount("b1");
    cached = { build: savedRevision(5) };
    editor.render();
    cached = { build: savedRevision(3) };
    editor.render();
    expect(editor.current.draft.name).toBe("Revision 5");
    expect(editor.current.isDirty).toBe(false);

    await editor.actAsync((hook) => hook.save());
    expect(replaced.map((call) => call.revision)).toEqual([5]);
  });

  test("its own write reaching the cache mid-save does not re-hydrate", async () => {
    const editor = mount("b1");
    let nameMidSave = "";
    onReplace = () => {
      cached = { build: savedRevision(2) };
      editor.render();
      nameMidSave = editor.current.draft.name;
    };
    await editor.actAsync((hook) => hook.save());
    expect(nameMidSave).toBe("Revision 1");
    expect(editor.current.draft.name).toBe("Revision 1");
  });

  test("opens a build that arrives after mount", () => {
    cached = {};
    const editor = mount("b1");
    cached = { build: savedRevision(1) };
    editor.render();
    expect(editor.current.draft.name).toBe("Revision 1");
  });

  test("reloading drops a conflict raised while it was loading", async () => {
    const editor = mount("b1");
    editor.act((hook) => hook.patchDraft({ name: "My edit" }));
    refetch = async () => {
      editor.act((hook) => hook.setHasRevisionConflict(true));
      return savedRevision(2);
    };
    await editor.actAsync((hook) => hook.reloadNewest());
    expect(editor.current.draft.name).toBe("Revision 2");
    expect(editor.current.hasRevisionConflict).toBe(false);
  });

  test("its own save moves the revision on", async () => {
    const editor = mount("b1");
    await editor.actAsync((hook) => hook.save());
    await editor.actAsync((hook) => hook.save());
    expect(replaced.map((call) => call.revision)).toEqual([1, 2]);
  });

  test("replaces nothing before the build has opened", async () => {
    cached = {};
    const editor = mount("b1");
    editor.act((hook) => hook.patchDraft({ name: "x" }));
    editor.act(equipPlain);
    await editor.actAsync((hook) => hook.save());
    expect(replaced).toEqual([]);
    expect(bodies).toEqual([]);
    // Not even attempted: a failed attempt would leave a message.
    expect(editor.current.message).toBeNull();
  });

  test("reloading takes the newer revision and its requirement", async () => {
    refetch = async () =>
      savedRevision(2, bonusRecord("other", "Other Pelt", "group"));
    const editor = mount("b1");
    editor.act(equipRoll("match"));
    editor.act(equipPlain);
    await editor.actAsync((hook) => hook.reloadNewest());

    const { current } = editor;
    expect(current.draft.name).toBe("Revision 2");
    expect(current.requirement).toMatchObject({
      required: { setBonusId: "set", groupBonusId: "other" },
      fitting: null,
    });
    expect(current.isDirty).toBe(false);
    expect(current.message).toContain("Loaded the newest revision");

    await editor.actAsync((hook) => hook.save());
    expect(replaced.map((call) => call.revision)).toEqual([2]);
  });

  test.each([
    ["rejects", () => Promise.reject(new Error("offline"))],
    ["returns nothing", async () => undefined],
    ["returns the opened revision", async () => savedRevision(1)],
  ])("a refetch that %s keeps the edits", async (_case, result) => {
    refetch = result;
    const editor = mount("b1");
    editor.act((hook) => hook.patchDraft({ name: "My edit" }));
    await editor.actAsync((hook) => hook.reloadNewest());

    expect(editor.current.draft.name).toBe("My edit");
    expect(editor.current.message).toContain("Couldn't load");
    await editor.actAsync((hook) => hook.save());
    expect(replaced.map((call) => call.revision)).toEqual([1]);
  });

  test("a later fetch error leaves the opened editor on screen", () => {
    const editor = mount("b1");
    editor.act((hook) => hook.patchDraft({ name: "My edit" }));
    cached = { ...cached, error: new Error("offline") };
    editor.render();

    expect(editor.current.loadError).toBeNull();
    expect(editor.current.isLoadingBuild).toBe(false);
    expect(editor.current.draft.name).toBe("My edit");
    expect(toasts.toast).not.toHaveBeenCalled();
  });
});

describe("editor wiring", () => {
  test("drops bonuses that arrive paired with another weapon", () => {
    initialDraft = {
      ...opened,
      composition: {
        ...opened.composition,
        weapon: { ...openedWeapon, weaponId: "plain" },
      },
    };
    expect(run().draft.composition.weapon).toMatchObject({
      weaponId: "plain",
      setBonusId: null,
      groupBonusId: null,
    });
  });

  test("asks for saved weapons to be refetched on focus", () => {
    mount();
    expect(customWeaponOptions).toEqual({ revalidateOnFocus: true });
  });

  test.each([
    [{ isLoading: true, error: null }, "Checking your saved weapons"],
    [
      { isLoading: false, error: new Error("x") },
      "Couldn't check your saved weapons.",
    ],
  ])("the catalog state reaches the match status (%o)", (state, message) => {
    catalogState = state;
    saved.weapons = [];
    const html = markup();
    expect(html).toContain(message);
    expect(html).not.toContain("None of your saved weapons");
  });

  test("a refetch of saved weapons is not reported as no match", () => {
    saved.weapons = [];
    saved.isValidating = true;
    expect(markup()).toContain("Checking your saved weapons");
  });

  test("announces a weapon that fits", () => {
    expect(markup(equipRoll("match"))).toContain(
      "Roll match provides both bonuses.",
    );
  });

  test("has a focusable requirement block for the buttons to return to", () => {
    expect(markup()).toMatch(
      /<div data-weapon-requirement="true" role="group" aria-label="Weapon requirement" tabindex="-1"/,
    );
  });

  test("renders no banner slot without a requirement", () => {
    expect(markup()).toContain('data-slot="weapon-banner"');
    initialDraft = EMPTY_DRAFT;
    expect(markup()).not.toContain('data-slot="weapon-banner"');
  });
});
