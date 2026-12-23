import { expect, open, test } from "nsh/test";
import type { LayoutTreeNode } from "nsh/test";

/** The panel: the box whose child scrolls the body. */
const panelOf = (nodes: readonly LayoutTreeNode[]): LayoutTreeNode | undefined => {
  for (const node of nodes) {
    if (node.children.some((child) => child.type === "scroll")) return node;
    const inner = panelOf(node.children);
    if (inner) return inner;
  }
  return undefined;
};

/** The view that draws the material behind the open panel's body, if there is one. */
const backing = async (platform: "macos" | "ios" | "web", name: "Themed" | "Own") => {
  const app = await open("./sheet-material.fixture.tsx", { platform, width: 520, height: 640 });
  await app.press(`text:Open ${name}`);
  await app.waitFor(`text:${name} panel`);
  const panel = panelOf(app.layoutTree())!;
  return { panel, view: panel.children.find((child) => child.type === "view") };
};

for (const platform of ["macos", "ios"] as const) {
  test(`Apple's sheet draws its material behind the body on ${platform}`, async () => {
    const { panel, view } = await backing(platform, "Themed");
    expect(view!.frame).toMatchObject({
      x: panel.frame.x,
      y: panel.frame.y,
      width: panel.frame.width,
    });
    // It runs past the window's edge, so only its rounded top corners show.
    expect(view!.frame.height).toBeGreaterThan(panel.frame.height);
  });

  test(`a sheet with a fill of its own draws no material on ${platform}`, async () => {
    expect((await backing(platform, "Own")).view).toBeUndefined();
  });
}

test("a sheet on the web draws its CSS material behind the body", async () => {
  const { panel, view } = await backing("web", "Themed");
  expect(view).toBeDefined();
  expect(view!.frame).toMatchObject({
    x: panel.frame.x,
    y: panel.frame.y,
    width: panel.frame.width,
  });
  expect((await backing("web", "Own")).view).toBeUndefined();
});
