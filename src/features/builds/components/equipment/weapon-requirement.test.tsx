import { describe, expect, test } from "bun:test";
import { isValidElement, type ReactElement, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { EMPTY_DRAFT } from "../../config";
import { WeaponRequirement } from "./weapon-requirement";

type ButtonProps = React.ComponentProps<typeof Button>;
type Controller = React.ComponentProps<typeof WeaponRequirement>["controller"];

/** Every Button in the tree, expanding the hook-free `SavedMatches`. */
const buttons = (node: ReactNode): ButtonProps[] => {
  if (Array.isArray(node)) return node.flatMap(buttons);
  if (!isValidElement(node)) return [];
  const { type, props } = node as ReactElement<{ children?: ReactNode }>;
  if (type === Button) return [props as ButtonProps];
  if (typeof type === "function" && type.name === "SavedMatches") {
    return buttons((type as (p: unknown) => ReactNode)(props));
  }
  return buttons(props.children);
};

const pair = { setBonusId: "set", groupBonusId: "group" };

/** Renders the block and presses one button, logging what it asked for. */
const press = (label: string, state: Partial<Controller>) => {
  const calls: unknown[][] = [];
  const log =
    (name: string) =>
    (...args: unknown[]) => {
      calls.push([name, ...args]);
    };
  const controller = {
    draft: {
      ...EMPTY_DRAFT,
      composition: {
        ...EMPTY_DRAFT.composition,
        weapon: { ...EMPTY_DRAFT.composition.weapon, ...pair },
      },
    },
    requirement: { required: pair, removed: null, fitting: null },
    bonusOptions: { set: [], group: [] },
    savedWeapons: [{ id: "r1", name: "Roll", weaponId: "gogma", ...pair }],
    weaponCatalog: [
      {
        id: "gogma",
        name: "Ostrak",
        kind: "bow",
        artian: { family: "gogma" },
      },
    ],
    isSignedIn: true,
    setSavedWeapon: log("setSavedWeapon"),
    undoWeapon: log("undoWeapon"),
    removeRequirement: log("removeRequirement"),
    restoreRequirement: log("restoreRequirement"),
    retrySavedWeapons: log("retrySavedWeapons"),
    ...state,
  } as unknown as Controller;

  const button = buttons(WeaponRequirement({ controller })).find(
    (props) => (props["aria-label"] ?? props.children) === label,
  )!;
  const focused: unknown[] = [];
  button.onClick!({
    currentTarget: {
      closest: () => ({ focus: (options: unknown) => focused.push(options) }),
    },
  } as unknown as React.MouseEvent<HTMLButtonElement>);
  return { calls, focused };
};

const equipped = {
  draft: {
    ...EMPTY_DRAFT,
    composition: {
      ...EMPTY_DRAFT.composition,
      weapon: { ...EMPTY_DRAFT.composition.weapon, weaponId: "plain" },
    },
  },
};
const removed = {
  requirement: { required: null, removed: pair, fitting: null },
};

describe("requirement buttons", () => {
  test.each([
    ["Equip Roll, Bow", {}, ["setSavedWeapon", "r1"]],
    ["Undo equipping This weapon", equipped, ["undoWeapon"]],
    ["Remove requirement", {}, ["removeRequirement"]],
    [
      "Try again",
      { savedWeapons: [], savedWeaponsError: new Error("x") },
      ["retrySavedWeapons"],
    ],
    ["Undo removing the requirement", removed, ["restoreRequirement"]],
  ])("%s acts, then keeps focus in the card", (label, state, call) => {
    const result = press(label, state);
    expect(result.calls).toEqual([call]);
    expect(result.focused).toEqual([{ preventScroll: true }]);
  });
});
