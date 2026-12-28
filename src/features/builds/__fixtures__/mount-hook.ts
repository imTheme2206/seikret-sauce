import { spyOn } from "bun:test";
import * as React from "react";

/**
 * Hosts a hook without a DOM by standing in for `useState`, `useRef`, `useMemo`
 * and `useEffect`. Unlike a server render, effects run and state set after an
 * `await` shows up in `current`. The hook may use no other React hooks, and
 * effect cleanups never run.
 */
export const mountHook = <T>(useHook: () => T) => {
  const slots: unknown[] = [];
  const effects: (() => void)[] = [];
  let index = 0;
  let isStale = false;
  let current!: T;

  const slot = <S>(initial: () => S): [S, number] => {
    const at = index++;
    if (!(at in slots)) slots[at] = initial();
    return [slots[at] as S, at];
  };
  const changed = (before?: unknown[], after?: unknown[]) =>
    !before || !after || after.some((dep, i) => !Object.is(dep, before[i]));

  const fakes = {
    useState: (initial: unknown) => {
      const [value, at] = slot(() =>
        typeof initial === "function" ? initial() : initial,
      );
      const set = (next: unknown) => {
        const state =
          typeof next === "function" ? next(slots[at]) : (next as unknown);
        if (!Object.is(state, slots[at])) isStale = true;
        slots[at] = state;
      };
      return [value, set];
    },
    useRef: (initial: unknown) => slot(() => ({ current: initial }))[0],
    useMemo: (create: () => unknown, deps?: unknown[]) => {
      const [previous, at] = slot<{ deps?: unknown[]; value?: unknown }>(
        () => ({}),
      );
      if (!("deps" in previous) || changed(previous.deps, deps)) {
        slots[at] = { deps, value: create() };
      }
      return (slots[at] as { value: unknown }).value;
    },
    useEffect: (effect: () => void, deps?: unknown[]) => {
      const [previous, at] = slot<{ deps?: unknown[] }>(() => ({}));
      if (!("deps" in previous) || changed(previous.deps, deps)) {
        slots[at] = { deps };
        effects.push(effect);
      }
    },
  };

  const render = () => {
    const spies = Object.entries(fakes).map(([name, fake]) =>
      spyOn(React, name as "useState").mockImplementation(fake as never),
    );
    try {
      let passes = 0;
      do {
        if (++passes > 20) throw new Error("The hook never settled");
        index = 0;
        isStale = false;
        current = useHook();
        effects.splice(0).forEach((effect) => effect());
      } while (isStale);
    } finally {
      spies.forEach((spy) => spy.mockRestore());
    }
  };

  render();
  return {
    get current() {
      return current;
    },
    /** Runs an event handler, then re-renders. */
    act(handler: (hook: T) => void) {
      handler(current);
      render();
    },
    async actAsync(handler: (hook: T) => Promise<unknown>) {
      await handler(current);
      render();
    },
    /** Re-renders after an outside change, such as a moved SWR cache. */
    render,
  };
};
