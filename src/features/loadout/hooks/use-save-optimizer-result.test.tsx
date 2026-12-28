import { afterEach, beforeEach, describe, expect, spyOn, test } from "bun:test";
import * as buildApi from "@/features/builds/hooks/use-build-api";
import { BuildApiError } from "@/features/builds/lib/errors";
import * as auth from "@/hooks/use-auth";
import * as toasts from "@/hooks/use-toast";
import { renderSteps } from "../__fixtures__/render-steps";
import { resultIdentity, resultKey } from "../lib/result-identity";
import type { LoadoutResult } from "../types";
import { useSaveOptimizerResult } from "./use-save-optimizer-result";
import type { SearchedInputs } from "./use-search-sets";

const result = {
  armorNames: ["Head"],
  rarities: [8],
  decoNames: [],
  skills: {},
} as unknown as LoadoutResult;
const searched: SearchedInputs = {
  selected: {
    Agitator: {
      name: "Agitator",
      level: 1,
      maxLevel: 5,
      category: "armor",
      icon: null,
    },
  },
  weapon: { set: "Gore", group: null },
};
const searchedKey = () => resultKey(resultIdentity(result, searched.weapon));

type Call = {
  body: Parameters<ReturnType<typeof buildApi.useBuildApi>["importBuild"]>[0];
  key: string;
  succeed: () => void;
  fail: () => void;
};

let userId = "A";
let calls: Call[] = [];
let spies: { mockRestore: () => void }[] = [];
let toast: ReturnType<typeof spyOn<typeof toasts, "toast">>;

// Spies, unlike `mock.module`, are undone and so cannot reach other test files.
beforeEach(() => {
  userId = "A";
  calls = [];
  toast = spyOn(toasts, "toast").mockImplementation(() => crypto.randomUUID());
  spies = [
    toast,
    spyOn(auth, "useAuth").mockImplementation(
      () =>
        ({
          session: { user: { id: userId } },
          signInWithDiscord: async () => {},
        }) as unknown as auth.UseAuth,
    ),
    spyOn(buildApi, "useBuildApi").mockImplementation(
      () =>
        ({
          importBuild: (body: Call["body"], key: string) =>
            new Promise((resolve, reject) => {
              calls.push({
                body,
                key,
                succeed: () => resolve({ id: "b", revision: 1 }),
                fail: () => reject(new BuildApiError(500, "X", "boom")),
              });
            }),
        }) as unknown as ReturnType<typeof buildApi.useBuildApi>,
    ),
  ];
});
afterEach(() => spies.forEach((spy) => spy.mockRestore()));

type Hook = ReturnType<typeof useSaveOptimizerResult>;
const render = (...steps: ((hook: Hook) => void)[]) =>
  renderSteps(() => useSaveOptimizerResult(searched), steps);

/** Lets the hashing and request start. */
const requested = async (count: number) => {
  for (let i = 0; i < 100 && calls.length < count; i++) await Bun.sleep(1);
};

describe("useSaveOptimizerResult", () => {
  test("a save sends the derived key and the searched inputs", async () => {
    let done!: Promise<void>;
    render((hook) => {
      done = hook.saveResult(result, 0);
    });
    await requested(1);
    calls[0]!.succeed();
    await done;

    expect(calls[0]!.key).toBe(await searchedKey());
    expect(calls[0]!.body.weapon).toEqual({
      setBonus: "Gore",
      groupBonus: null,
    });
    expect(calls[0]!.body.name).toBe("Optimized: Agitator");
    expect(toast).toHaveBeenCalledTimes(1);
  });

  test("a copy sends a different key each time", async () => {
    for (let i = 0; i < 2; i++) {
      let done!: Promise<void>;
      render((hook) => {
        done = hook.saveCopy(result, 0);
      });
      await requested(i + 1);
      calls[i]!.succeed();
      await done;
    }

    expect(calls[0]!.key).not.toBe(await searchedKey());
    expect(calls[1]!.key).not.toBe(calls[0]!.key);
    expect(calls[0]!.body.name).toBe("Optimized: Agitator — Copy");
  });

  test("a second click before re-render sends nothing", async () => {
    render((hook) => {
      void hook.saveResult(result, 0);
      void hook.saveResult(result, 0);
    });
    await requested(2);

    expect(calls).toHaveLength(1);
  });

  test("a finished save releases the guard", async () => {
    let done!: Promise<void>;
    const hook = render((hook) => {
      done = hook.saveResult(result, 0);
    });
    await requested(1);
    calls[0]!.succeed();
    await done;

    void hook.saveResult(result, 0);
    await requested(2);

    expect(calls).toHaveLength(2);
  });

  test.each(["succeed", "fail"] as const)(
    "a late reply for the previous account shows no toast (%s)",
    async (reply) => {
      let done!: Promise<void>;
      render(
        (hook) => {
          done = hook.saveResult(result, 0);
        },
        () => {
          userId = "B";
        },
      );
      await requested(1);
      calls[0]![reply]();
      await done;

      expect(toast).not.toHaveBeenCalled();
    },
  );

  test("an account switch clears the saving indicator", async () => {
    let wasBusy = false;
    const hook = render(
      (hook) => void hook.saveResult(result, 0),
      (hook) => {
        wasBusy = hook.isBusy && hook.saveStateFor(result).isSaving;
        userId = "B";
      },
      // The switch takes effect on this pass.
      () => {},
    );

    expect(wasBusy).toBe(true);
    expect(hook.isBusy).toBe(false);
    expect(hook.saveStateFor(result).isSaving).toBe(false);
    // Let the request land inside this test.
    await requested(1);
  });

  test("an old reply does not release the new account's guard", async () => {
    let first!: Promise<void>;
    const hook = render(
      (hook) => {
        first = hook.saveResult(result, 0);
      },
      () => {
        userId = "B";
      },
      (hook) => void hook.saveResult(result, 0),
    );
    await requested(2);
    expect(calls).toHaveLength(2);

    calls[0]!.succeed();
    await first;
    void hook.saveResult(result, 0);
    await requested(3);

    expect(calls).toHaveLength(2);
  });
});
