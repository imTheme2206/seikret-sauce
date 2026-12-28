import { describe, expect, test } from "bun:test";
import { ApiError } from "openapi-typescript-fetch";
import { BuildApiError, toBuildApiError } from "@/features/builds/lib/errors";
import type { LoadoutResult } from "../types";
import { recordFromBuild, recordFromError, toImportBody } from "./save-result";

describe("recordFromBuild", () => {
  test("an untouched build is saved, a revised one was already there", () => {
    expect(recordFromBuild({ id: "a", revision: 1 })).toEqual({
      buildId: "a",
      outcome: "saved",
    });
    expect(recordFromBuild({ id: "a", revision: 2 })).toEqual({
      buildId: "a",
      outcome: "already",
    });
  });
});

describe("recordFromError", () => {
  const reused = "IDEMPOTENCY_KEY_REUSED";

  test("a reused key with a build id was already saved", () => {
    const error = new BuildApiError(409, reused, "x", { id: "a" });

    expect(recordFromError(error)).toEqual({
      buildId: "a",
      outcome: "already",
    });
  });

  test.each([
    new BuildApiError(409, reused, "x"),
    new BuildApiError(409, reused, "x", { id: 3 }),
    new BuildApiError(409, "SAVED_BUILD_LIMIT_REACHED", "x", { id: "a" }),
    new BuildApiError(500, reused, "x", { id: "a" }),
    new Error("offline"),
  ])("treats %p as a failure", (error) => {
    expect(recordFromError(error)).toBeNull();
  });

  test("reads the id from the transport error", () => {
    const error = new ApiError({
      url: "/",
      status: 409,
      statusText: "Conflict",
      headers: new Headers(),
      data: { error: { code: reused, message: "x", details: { id: "a" } } },
    });

    expect(toBuildApiError(error).details).toEqual({ id: "a" });
    expect(recordFromError(toBuildApiError(error))?.buildId).toBe("a");
  });
});

test("the import body carries the searched weapon and the raw result", () => {
  const result = { armorNames: [] } as unknown as LoadoutResult;
  const body = toImportBody(result, { set: "Gore", group: null }, "Name");

  expect(body.result).toBe(result);
  expect(body.weapon).toEqual({ setBonus: "Gore", groupBonus: null });
  expect(body.name).toBe("Name");
  expect(body.isShared).toBe(false);
});
