import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

type Tree = ReturnType<Awaited<ReturnType<typeof openGallery>>["layoutTree"]>[number];

const walk = (nodes: Tree[], visit: (node: Tree) => void) => {
  for (const node of nodes) {
    visit(node);
    walk(node.children, visit);
  }
};

/** Whether a visible node of `type` and `width` × `height` draws inside `node`. */
const hasMarker = (node: Tree, type: string, width: number, height: number) => {
  let found = false;
  walk([node], (child) => {
    if (child.type !== type || child.hidden || child.testID) return;
    if (Math.abs(child.frame.width - width) > 0.01 || Math.abs(child.frame.height - height) > 0.01)
      return;
    found = true;
  });
  return found;
};

/** The option node in the layout tree whose top-left corner is that of the named row. */
const rowNode = (app: Awaited<ReturnType<typeof openGallery>>, selector: string): Tree => {
  const row = app.layout(selector);
  if (!row) throw new Error(`missing row ${selector}`);
  let found: Tree | undefined;
  walk(app.layoutTree(), (node) => {
    if (found) return;
    if (
      Math.abs(node.frame.x - row.x) < 0.01 &&
      Math.abs(node.frame.y - row.y) < 0.01 &&
      Math.abs(node.frame.width - row.width) < 0.01 &&
      Math.abs(node.frame.height - row.height) < 0.01
    )
      found = node;
  });
  if (!found) throw new Error(`missing layout node for ${selector}`);
  return found;
};

/** The row's content view, inside its 1-point pressable edge. */
const rowContent = (app: Awaited<ReturnType<typeof openGallery>>, selector: string): Tree => {
  const outer = rowNode(app, selector);
  let found: Tree | undefined;
  walk([outer], (node) => {
    if (node === outer || found) return;
    if (
      Math.abs(node.frame.x - outer.frame.x - 1) < 0.01 &&
      Math.abs(node.frame.y - outer.frame.y - 1) < 0.01 &&
      Math.abs(node.frame.width - (outer.frame.width - 2)) < 0.01 &&
      Math.abs(node.frame.height - (outer.frame.height - 2)) < 0.01
    )
      found = node;
  });
  if (!found) throw new Error(`missing row content for ${selector}`);
  return found;
};

test("WinUI marks a chosen row with the leading pill and a 36-point pointer row", async () => {
  const app = await openGallery("./list-mark.fixture.tsx", {
    platform: "windows",
    width: 460,
    height: 420,
  });
  const chosen = app.layout("role:option[Email]");
  const other = app.layout("role:option[Phone]");
  expect(chosen?.height).toBe(38);
  expect(other?.height).toBe(38);
  expect(rowContent(app, "role:option[Email]").frame.height).toBe(36);
  expect(rowContent(app, "role:option[Phone]").frame.height).toBe(36);
  expect(hasMarker(rowNode(app, "role:option[Email]"), "view", 3, 16)).toBe(true);
  expect(hasMarker(rowNode(app, "role:option[Phone]"), "view", 3, 16)).toBe(false);
  app.dispose();
});

// Apple's check is an image: the row's solid highlight recolours it by class.
for (const [theme, check] of [
  ["material", "canvas"],
  ["apple", "image"],
] as const) {
  test(`${theme} marks a chosen row with the trailing check, not a pill`, async () => {
    const app = await openGallery("./list-mark.fixture.tsx", {
      platform: "macos",
      width: 460,
      height: 420,
    });
    await app.press(`id:theme-${theme}`);
    await app.press("id:select");
    await app.waitFor("role:option[Email]");
    expect(rowContent(app, "role:option[Email]").frame.height).toBe(32);
    expect(hasMarker(rowNode(app, "role:option[Email]"), "view", 3, 16)).toBe(false);
    expect(hasMarker(rowNode(app, "role:option[Email]"), check, 14, 14)).toBe(true);
    expect(hasMarker(rowNode(app, "role:option[Phone]"), check, 14, 14)).toBe(false);
    app.dispose();
  });
}
