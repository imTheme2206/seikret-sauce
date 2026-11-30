import { expect, test } from "bun:test";
import type { EditorArtianPanel, Weapon } from "@/features/builds/types";
import { forgeIssue, type ForgeState } from "./forge-issue";

const gogma = { id: "w1", artian: { family: "gogma" } } as unknown as Weapon;
const plain = { id: "w2", artian: null } as unknown as Weapon;
const gogmaPanel = {
  family: "gogma",
  issue: null,
} as unknown as EditorArtianPanel;

const ready: ForgeState = {
  name: "Fire Focus GS",
  weapon: gogma,
  panel: gogmaPanel,
  setBonusId: "s1",
  groupBonusId: "g1",
  isCatalogLoading: false,
  hasCatalogError: false,
  isAtLimit: false,
};

test("a complete Gogma roll with a name can be saved", () => {
  expect(forgeIssue(ready)).toBeNull();
});

test("reports blockers in the order the hunter can fix them", () => {
  expect(forgeIssue({ ...ready, isCatalogLoading: true, name: "" })).toBe(
    "Loading weapon rules…",
  );
  expect(forgeIssue({ ...ready, name: "  " })).toBe(
    "Enter a name to save this weapon.",
  );
  expect(forgeIssue({ ...ready, weapon: null })).toContain("Choose an Artian");
  expect(forgeIssue({ ...ready, weapon: plain, panel: null })).toBe(
    "Choose an Artian or Gogma Artian base.",
  );
  expect(
    forgeIssue({
      ...ready,
      panel: { ...gogmaPanel, issue: "Too many parts." },
    }),
  ).toBe("Too many parts.");
  expect(forgeIssue({ ...ready, groupBonusId: null })).toBe(
    "Choose both the Gogma Set Bonus and Group Bonus.",
  );
});

test("a full box blocks saving before anything else is checked", () => {
  expect(forgeIssue({ ...ready, isAtLimit: true, name: "" })).toContain(
    "box is full",
  );
});
