import { expect, test } from "bun:test";
import { array, object, string } from "yup";
import { collectErrors, firstError, hasErrors } from "./validation";

const schema = object({
  name: string().trim().required("Name it"),
  tags: array(object({ id: string().required("Pick one") })),
});

test("collects every failing field by path", () => {
  const errors = collectErrors(schema, {
    name: " ",
    tags: [{ id: "a" }, { id: "" }],
  });
  expect(errors).toEqual({ name: "Name it", "tags[1].id": "Pick one" });
  expect(hasErrors(errors)).toBe(true);
});

test("valid values produce no errors", () => {
  const errors = collectErrors(schema, { name: "Charm", tags: [] });
  expect(errors).toEqual({});
  expect(hasErrors(errors)).toBe(false);
});

test("picks the first error in the given order, not schema order", () => {
  expect(firstError({ b: "B", a: "A" }, ["a", "b"])).toBe("A");
  expect(firstError({}, ["a"])).toBeNull();
});

test("passes context to rules that need outside data", () => {
  const withContext = object({
    value: string().test("allowed", "Not allowed", (value, ctx) =>
      (ctx.options.context?.allowed as string[]).includes(value ?? ""),
    ),
  });
  expect(
    collectErrors(withContext, { value: "x" }, { allowed: ["y"] }),
  ).toEqual({
    value: "Not allowed",
  });
});
