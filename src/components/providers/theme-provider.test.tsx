import { afterEach, expect, test } from "bun:test";
import type { ReactElement } from "react";
import { mountHook } from "@/features/builds/__fixtures__/mount-hook";
import { ThemeProvider } from "./theme-provider";

afterEach(() => {
  delete (globalThis as { window?: unknown }).window;
});

type Value = { theme: string; setTheme: (theme: "light") => void };

/** Mounts the provider over a stub window; returns it with the applied classes. */
const mount = (storageKey: string, storage: () => unknown) => {
  const classes = new Set<string>();
  (globalThis as { window?: unknown }).window = Object.defineProperty(
    {
      document: {
        documentElement: {
          classList: {
            add: (name: string) => void classes.add(name),
            remove: (...names: string[]) =>
              names.forEach((name) => classes.delete(name)),
          },
        },
      },
      matchMedia: () => ({ matches: true }),
    },
    "localStorage",
    { get: storage },
  );
  const hook = mountHook(
    () =>
      (
        ThemeProvider({
          children: null,
          defaultTheme: "dark",
          storageKey,
        }) as ReactElement<{ value: Value }>
      ).props.value,
  );
  return { hook, classes };
};

test("blocked storage applies the default and still lets the theme change", () => {
  const { hook, classes } = mount("theme-blocked", () => {
    throw new DOMException("denied", "SecurityError");
  });
  expect([...classes]).toEqual(["dark"]);
  hook.act((value) => value.setTheme("light"));
  expect(hook.current.theme).toBe("light");
  expect([...classes]).toEqual(["light"]);
});

test("a full quota still lets the theme change", () => {
  const { hook, classes } = mount("theme-full", () => ({
    getItem: () => null,
    setItem: () => {
      throw new DOMException("full", "QuotaExceededError");
    },
  }));
  hook.act((value) => value.setTheme("light"));
  expect([...classes]).toEqual(["light"]);
});

test("a stored theme is honoured and an unknown one falls back", () => {
  const read = (stored: string) =>
    mount("theme-stored", () => ({ getItem: () => stored })).hook.current.theme;
  expect(read("light")).toBe("light");
  expect(read("system")).toBe("system");
  expect(read("not a theme")).toBe("dark");
});

test("the pre-paint script in index.html is dark unless a known theme is stored", async () => {
  const html = await Bun.file(`${import.meta.dir}/../../index.html`).text();
  const script = html.match(/<script>([\s\S]*?)<\/script>/)![1]!;
  const paint = (stored: string | null) => {
    const added: string[] = [];
    new Function("localStorage", "window", "document", script)(
      { getItem: () => stored },
      { matchMedia: () => ({ matches: false }) },
      {
        documentElement: {
          classList: { add: (name: string) => added.push(name) },
        },
      },
    );
    return added;
  };
  expect(paint(null)).toEqual(["dark"]);
  expect(paint("blue")).toEqual(["dark"]);
  expect(paint("dark")).toEqual(["dark"]);
  expect(paint("light")).toEqual(["light"]);
  expect(paint("system")).toEqual(["light"]);
});
