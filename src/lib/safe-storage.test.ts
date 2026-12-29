import { afterEach, expect, test } from "bun:test";
import { safeStorage } from "./safe-storage";

afterEach(() => {
  delete (globalThis as { window?: unknown }).window;
});

const denied = () => {
  throw new DOMException("denied", "SecurityError");
};

const stubStorage = (overrides: Partial<Storage> = {}) => {
  const store = new Map<string, string>();
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
      removeItem: (key: string) => void store.delete(key),
      ...overrides,
    },
  };
  return store;
};

test("reads and writes go straight to localStorage when it works", () => {
  const store = stubStorage();
  safeStorage.setItem("works", "a");
  expect(store.get("works")).toBe("a");
  store.set("works", "changed by another tab");
  expect(safeStorage.getItem("works")).toBe("changed by another tab");
  safeStorage.removeItem("works");
  expect(store.has("works")).toBe(false);
});

test("a blocked localStorage property keeps values for the visit", () => {
  (globalThis as { window?: unknown }).window = Object.defineProperty(
    {},
    "localStorage",
    { get: denied },
  );
  expect(safeStorage.getItem("blocked")).toBeNull();
  safeStorage.setItem("blocked", "a");
  expect(safeStorage.getItem("blocked")).toBe("a");
  safeStorage.removeItem("blocked");
  expect(safeStorage.getItem("blocked")).toBeNull();
});

test("a failed write wins over the stale stored value until one succeeds", () => {
  const store = stubStorage({
    setItem: () => {
      throw new DOMException("full", "QuotaExceededError");
    },
  });
  store.set("full", "old");
  expect(safeStorage.getItem("full")).toBe("old");
  safeStorage.setItem("full", "new");
  expect(safeStorage.getItem("full")).toBe("new");

  const freed = stubStorage();
  safeStorage.setItem("full", "newer");
  expect(freed.get("full")).toBe("newer");
  freed.set("full", "from storage");
  expect(safeStorage.getItem("full")).toBe("from storage");
});

test("throwing reads and removals are contained", () => {
  const store = stubStorage({ getItem: denied, removeItem: denied });
  store.set("unreadable", "a");
  expect(safeStorage.getItem("unreadable")).toBeNull();
  safeStorage.removeItem("unreadable");
  stubStorage().set("unreadable", "a");
  expect(safeStorage.getItem("unreadable")).toBeNull();
});

test("a successful removal drops the value a failed write left behind", () => {
  stubStorage({
    setItem: () => {
      throw new DOMException("full", "QuotaExceededError");
    },
  });
  safeStorage.setItem("removed", "a");
  safeStorage.removeItem("removed");
  expect(safeStorage.getItem("removed")).toBeNull();
});

test("release reads storage again but keeps a failed removal", () => {
  const store = stubStorage({ setItem: denied, removeItem: denied });
  store.set("released", "stored");
  safeStorage.setItem("released", "memory");
  safeStorage.release("released");
  expect(safeStorage.getItem("released")).toBe("stored");

  safeStorage.removeItem("released");
  safeStorage.release("released");
  expect(safeStorage.getItem("released")).toBeNull();
});

test("storage counts as blocked only when it cannot be read", () => {
  stubStorage();
  expect(safeStorage.isBlocked()).toBe(false);
  stubStorage({ setItem: denied });
  expect(safeStorage.isBlocked()).toBe(false);
  stubStorage({ getItem: denied });
  expect(safeStorage.isBlocked()).toBe(true);
  (globalThis as { window?: unknown }).window = Object.defineProperty(
    {},
    "localStorage",
    { get: denied },
  );
  expect(safeStorage.isBlocked()).toBe(true);
});

/** What the browser fires in a tab when another one changes storage. */
const otherTabWrote = (key: string | null) =>
  globalThis.dispatchEvent(Object.assign(new Event("storage"), { key }));

test("another tab's write replaces the value held in memory", () => {
  const store = stubStorage({ setItem: denied });
  safeStorage.setItem("shared", "older");
  safeStorage.setItem("untouched", "mine");
  store.set("shared", "newer");
  otherTabWrote("shared");
  expect(safeStorage.getItem("shared")).toBe("newer");
  expect(safeStorage.getItem("untouched")).toBe("mine");
});

test("another tab clearing storage drops everything held in memory", () => {
  stubStorage({ setItem: denied });
  safeStorage.setItem("cleared-1", "a");
  safeStorage.setItem("cleared-2", "b");
  otherTabWrote(null);
  expect(safeStorage.getItem("cleared-1")).toBeNull();
  expect(safeStorage.getItem("cleared-2")).toBeNull();
});
