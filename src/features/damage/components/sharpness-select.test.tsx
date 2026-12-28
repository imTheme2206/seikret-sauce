import { expect, test } from "bun:test";
import { findElements } from "../__fixtures__/element-tree";

const { SelectItem } = await import("@/components/ui/select");
const { SharpnessSelect } = await import("./sharpness-select");

test("only colours up to the weapon's maximum are offered", () => {
  const tree = SharpnessSelect({
    value: null,
    maxSharpness: "green",
    onChange: () => {},
  });
  const offered = findElements(
    tree,
    (element) => element.type === SelectItem,
  ).map((element) => element.props.value);
  expect(offered).toEqual(["auto", "red", "orange", "yellow", "green"]);
});
