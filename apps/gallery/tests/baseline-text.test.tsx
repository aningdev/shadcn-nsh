import { expect, open, test } from "nsh/test";

import type { App } from "./kit";

type Node = ReturnType<App["layoutTree"]>[number];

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

function assertNoClipOrOverflow(app: App, testID: string) {
  const nodes = inside(app, testID);
  expect(nodes.length).toBeGreaterThan(1);
  const parent = app.layout(`id:${testID}`);
  if (!parent) throw new Error(`no layout for ${testID}`);
  for (const node of nodes) {
    expect({ testID, type: node.type, clipped: node.clipped }).toEqual({
      testID,
      type: node.type,
      clipped: false,
    });
    if (node.type === "text") {
      expect(node.frame.x).toBeGreaterThanOrEqual(parent.x - 0.5);
      expect(node.frame.x + node.frame.width).toBeLessThanOrEqual(parent.x + parent.width + 0.5);
    }
  }
  expect(parent).toMatchObject({ clipped: false, hidden: false });
}

test("Button, Badge, Item and Card grow with the largest system text size without clipping", async () => {
  const standard = await open("./baseline-text.fixture.tsx", {
    platform: "macos",
    width: 390,
    height: 1600,
    fontScale: 1,
  });
  const large = await open("./baseline-text.fixture.tsx", {
    platform: "macos",
    width: 390,
    height: 1600,
    fontScale: 3.12,
  });

  for (const id of ["button-box", "badge-box", "item-box", "card-box"]) {
    expect(large.layout(`id:${id}`)!.height).toBeGreaterThan(standard.layout(`id:${id}`)!.height);
    assertNoClipOrOverflow(large, id);
  }
  expect(large.spanStyle("text:Grüße senden").fontSize).toBeGreaterThan(
    standard.spanStyle("text:Grüße senden").fontSize,
  );
  for (const node of large.layoutTree()) {
    expect(node.frame.x).toBeGreaterThanOrEqual(-0.5);
    expect(node.frame.x + node.frame.width).toBeLessThanOrEqual(390.5);
  }
});

test("a long German word is truncated inside a narrow Badge instead of overflowing", async () => {
  const app = await open("./baseline-text.fixture.tsx", {
    platform: "macos",
    width: 390,
    height: 1600,
  });
  expect(app.layout("id:narrow-badge-box")?.width).toBe(120);
  expect(app.layout("id:long-badge")?.width).toBeLessThanOrEqual(120.5);
  assertNoClipOrOverflow(app, "narrow-badge-box");
});

test("a long German word is truncated inside a narrow Item instead of overflowing", async () => {
  const app = await open("./baseline-text.fixture.tsx", {
    platform: "macos",
    width: 390,
    height: 1600,
  });
  expect(app.layout("id:narrow-box")?.width).toBe(240);
  expect(app.layout("id:long-item")?.width).toBeLessThanOrEqual(240.5);
  assertNoClipOrOverflow(app, "narrow-box");
});
