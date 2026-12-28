import { expect, test } from "bun:test";
import type { MonsterPart } from "@/features/monsters/types";
import { computeEfr } from "../engine/efr";
import { rankParts } from "./rank-parts";

const zero = {
  slash: 0,
  blunt: 0,
  pierce: 0,
  fire: 0,
  water: 0,
  thunder: 0,
  ice: 0,
  dragon: 0,
  stun: 0,
};

const part = (
  id: string,
  kind: string,
  slash: number,
  health: number | null = 100,
): MonsterPart => ({
  id,
  kind,
  name: kind,
  health,
  kinsectEssence: null,
  multipliers: { ...zero, slash },
});

const input = {
  weapon: {
    kind: "great-sword",
    trueRaw: 200,
    affinity: 0,
    element: null,
    sharpness: "white",
  },
  skills: { "Weakness Exploit": 5 },
} as const;

const best = (parts: MonsterPart[]) => rankParts(input, parts).best?.part.id;

test("every row is computeEfr on that part alone, highest first", () => {
  const parts = [part("a", "tail", 0.3), part("b", "head", 0.65)];
  const { rows } = rankParts(input, parts);
  expect(rows.map((row) => row.part.id)).toEqual(["b", "a"]);
  for (const row of rows) {
    expect(row.result).toEqual(
      computeEfr({ ...input, multipliers: row.part.multipliers }),
    );
  }
});

test("situational parts come last, best first, and are never the best one", () => {
  const parts = [
    part("hide", "hide", 0.8, null),
    part("tail", "tail", 0.3),
    part("film", "waterfilm-tail", 0.9),
    part("leg", "left-front-leg", 0.65),
  ];
  expect(rankParts(input, parts).rows.map((row) => row.part.id)).toEqual([
    "leg",
    "tail",
    "film",
    "hide",
  ]);
  expect(best(parts)).toBe("leg");
});

test("a hide with its own HP can be the best part", () => {
  expect(best([part("head", "head", 0.4), part("hide", "hide", 0.65)])).toBe(
    "hide",
  );
});

test("ties keep upstream order", () => {
  expect(best([part("l", "left-leg", 0.6), part("r", "right-leg", 0.6)])).toBe(
    "l",
  );
});

test("when every part is situational the best of them is used", () => {
  expect(best([part("m", "mouth", 0.4), part("t", "tongue", 0.7)])).toBe("t");
  expect(rankParts(input, []).best).toBeNull();
});

test("parts rank by total damage, not by raw or hitzone alone", () => {
  const fire = (id: string, slash: number, fireZone: number) => ({
    ...part(id, id, slash),
    multipliers: { ...zero, slash, fire: fireZone },
  });
  const rank = (parts: MonsterPart[]) =>
    rankParts(
      {
        ...input,
        weapon: { ...input.weapon, element: { name: "fire", display: 900 } },
        skills: {},
      },
      parts,
    ).rows;

  // Chatacabra's own values: equal slash, and the head takes twice the fire.
  expect(
    rank([fire("left-front-leg", 0.6, 0.05), fire("head", 0.6, 0.1)])[0]!.part
      .id,
  ).toBe("head");

  // Lower slash and lower raw, still the higher total.
  const [first, second] = rank([
    fire("left-front-leg", 0.65, 0.2),
    fire("head", 0.62, 0.3),
  ]);
  expect(first!.part.id).toBe("head");
  expect(first!.result.effectiveRaw).toBeLessThan(second!.result.effectiveRaw);
  expect(first!.result.hitzone).toBeLessThan(second!.result.hitzone);
});
