import { expect, test } from "nsh/test";

import { openGallery, type App } from "./kit";

type Node = ReturnType<App["layoutTree"]>[number];

/** Every node under the view `testID` names, in tree order. */
function inside(app: App, testID: string): Node[] {
  const all: Node[] = [];
  const visit = (node: Node) => {
    all.push(node);
    for (const child of node.children) visit(child);
  };
  const root = app.layoutTree()[0];
  if (!root) return all;
  const find = (node: Node): Node | null => {
    if (node.testID === testID) return node;
    for (const child of node.children) {
      const hit = find(child);
      if (hit) return hit;
    }
    return null;
  };
  const hit = find(root);
  if (hit) visit(hit);
  return all;
}

function frameOf(app: App, testID: string) {
  const node = app.layout(`id:${testID}`);
  if (!node) throw new Error(`no layout for ${testID}`);
  return node;
}

function assertNoClipOrOverflow(app: App, testID: string) {
  const nodes = inside(app, testID);
  expect(nodes.length).toBeGreaterThan(1);
  for (const node of nodes) {
    expect({ testID, type: node.type, clipped: node.clipped }).toEqual({
      testID,
      type: node.type,
      clipped: false,
    });
    if (node.type === "text") {
      const parent = frameOf(app, testID);
      expect(node.frame.x).toBeGreaterThanOrEqual(parent.x - 0.5);
      expect(node.frame.x + node.frame.width).toBeLessThanOrEqual(parent.x + parent.width + 0.5);
    }
  }
  expect(app.layout(`id:${testID}`)).toMatchObject({ clipped: false, hidden: false });
}

test("components keep their text inside at the largest system text size", async () => {
  const standard = await openGallery("./font-scale.fixture.tsx", {
    fontScale: 1,
    height: 1600,
  });
  const large = await openGallery("./font-scale.fixture.tsx", {
    fontScale: 3.12,
    height: 1600,
  });

  for (const id of [
    "button-box",
    "field",
    "select-trigger",
    "tabs-list",
    "alert",
    "card",
    "badge-box",
  ]) {
    assertNoClipOrOverflow(large, id);
  }

  // A label keeps its 1:1 size at the normal text size.
  expect(large.spanStyle("text:Save changes").fontSize).toBeGreaterThan(
    standard.spanStyle("text:Save changes").fontSize,
  );

  // Containers that grow with their words stand taller at the larger size.
  for (const id of ["button-box", "field", "alert", "card", "badge-box"]) {
    expect(frameOf(large, id).height).toBeGreaterThan(frameOf(standard, id).height);
  }

  // Nothing spills out of the phone's width.
  for (const node of large.layoutTree()) {
    expect(node.frame.x).toBeGreaterThanOrEqual(-0.5);
    expect(node.frame.x + node.frame.width).toBeLessThanOrEqual(390.5);
  }
});

test("the manual font scale matches each component's span size", async () => {
  const app = await openGallery("./font-scale.fixture.tsx", {
    fontScale: 3.12,
    height: 1600,
  });
  const sizes = {
    button: app.spanStyle("text:Save changes").fontSize,
    label: app.spanStyle("text:Email address").fontSize,
    badge: app.spanStyle("text:New").fontSize,
    tab: app.spanStyle("text:Overview").fontSize,
  };
  expect(sizes.button).toBeGreaterThan(30);
  expect(sizes.label).toBeGreaterThan(30);
  expect(sizes.badge).toBeGreaterThan(13);
  expect(sizes.tab).toBeGreaterThan(13);
});
