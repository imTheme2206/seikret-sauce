import { expect, test } from "bun:test";
import type { ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SaveActions } from "./save-actions";

const render = (props: Partial<ComponentProps<typeof SaveActions>>) =>
  renderToStaticMarkup(
    <SaveActions
      isSignedIn
      isSaving={false}
      isBusy={false}
      onSave={async () => {}}
      onSaveCopy={async () => {}}
      {...props}
    />,
  );

test("signed out wins over a saved state", () => {
  const html = render({
    isSignedIn: false,
    saved: { buildId: "a", outcome: "saved" },
  });

  expect(html).toContain("Sign in to save");
  expect(html).not.toContain("In My Loadouts");
});

test("idle offers to save", () => {
  expect(render({})).toContain("Add to My Loadouts");
});

test("saving shows progress on an aria-disabled button", () => {
  const html = render({ isSaving: true, isBusy: true });

  expect(html).toContain("Saving…");
  expect(html).toContain('aria-disabled="true"');
  expect(html).not.toContain('disabled=""');
});

test("saved links to the build in a new tab and drops the save button", () => {
  const html = render({ saved: { buildId: "abc", outcome: "saved" } });

  expect(html).toContain("In My Loadouts");
  expect(html).toContain('href="/b/abc"');
  expect(html).toContain('target="_blank"');
  expect(html).toContain("(opens in new tab)");
  expect(html).toContain("Save another copy");
  expect(html).not.toContain("Add to My Loadouts");
  expect(html).not.toContain("saved this result before");
});

test("already saved explains why", () => {
  const html = render({ saved: { buildId: "abc", outcome: "already" } });

  expect(html).toContain("You saved this result before.");
  expect(html).toContain('href="/b/abc"');
});
