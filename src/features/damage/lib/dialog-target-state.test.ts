import { expect, test } from "bun:test";
import type { MonsterListItem } from "@/features/monsters/types";
import { dialogTargetState } from "./dialog-target-state";

const rathalos = { id: "29", name: "Rathalos" } as MonsterListItem;
const rathian = { id: "30", name: "Rathian" } as MonsterListItem;
const idle = { monster: null, isLoading: false, isError: false };
const failed = { ...idle, isError: true };
const offline = new Error("offline");

test("a failed stored monster is an error, a dropped one is not", () => {
  const state = (data?: MonsterListItem[]) =>
    dialogTargetState({ storedId: "29", list: { data }, selected: failed });
  expect(state([rathalos]).isError).toBe(true);
  expect(state(undefined).isError).toBe(true);
  expect(state([rathian]).isError).toBe(false);
});

test("with nothing stored only a list with no data is an error", () => {
  const state = (data?: MonsterListItem[]) =>
    dialogTargetState({
      storedId: null,
      list: { data, error: offline },
      selected: idle,
    });
  expect(state().isError).toBe(true);
  expect(state([rathalos]).isError).toBe(false);
});

test("a stored monster on its way is loading", () => {
  const loading = { ...idle, isLoading: true };
  const state = (storedId: string | null) =>
    dialogTargetState({ storedId, list: {}, selected: loading });
  expect(state("29").isLoading).toBe(true);
  expect(state(null).isLoading).toBe(false);
});

test("the picker falls back to the loaded monster without the list", () => {
  const state = (data?: MonsterListItem[]) =>
    dialogTargetState({
      storedId: "29",
      list: { data, error: offline },
      selected: { ...idle, monster: rathalos },
    });
  expect(state().monsters).toEqual([rathalos]);
  expect(state([rathian, rathalos]).monsters).toEqual([rathian, rathalos]);
});
