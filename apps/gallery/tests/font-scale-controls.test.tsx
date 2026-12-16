import { expect, test } from "nsh/test";

import { openGallery, type App } from "./kit";

type Node = ReturnType<App["layoutTree"]>[number];

/** The node whose testID matches, or null. */
function find(app: App, testID: string): Node | null {
  const root = app.layoutTree()[0];
  if (!root) return null;
  const visit = (node: Node): Node | null => {
    if (node.testID === testID) return node;
    for (const child of node.children) {
      const hit = visit(child);
      if (hit) return hit;
    }
    return null;
  };
  return visit(root);
}

function nodeOf(app: App, testID: string): Node {
  const node = find(app, testID);
  if (!node) throw new Error(`no layout for ${testID}`);
  return node;
}

/** Every node under `testID`, the node itself included, in tree order. */
function inside(app: App, testID: string): Node[] {
  const all: Node[] = [];
  const visit = (node: Node) => {
    all.push(node);
    for (const child of node.children) visit(child);
  };
  visit(nodeOf(app, testID));
  return all;
}

/** The tallest rendered text line in `node`'s subtree, or 0 when it draws no text. */
function textLineHeight(node: Node): number {
  const own = node.type === "text" ? node.frame.height : 0;
  return node.children.reduce((max, child) => Math.max(max, textLineHeight(child)), own);
}

const sizes = ["sm", "default", "lg"] as const;
const standardHeights = { sm: 24, default: 28, lg: 32 } as const;
const families = [
  "input",
  "select",
  "tabs",
  "button",
  "number",
  "toggle",
  "segmented",
  "combobox",
  "date",
] as const;
const ids = families.flatMap((family) => sizes.map((size) => `${family}-${size}`));

test("controls keep their rested heights at the standard text size", async () => {
  const app = await openGallery("./font-scale-controls.fixture.tsx", {
    fontScale: 1,
    height: 4000,
  });
  for (const family of families) {
    for (const size of sizes) {
      expect({
        id: `${family}-${size}`,
        height: nodeOf(app, `${family}-${size}`).frame.height,
      }).toEqual({ id: `${family}-${size}`, height: standardHeights[size] });
    }
  }
});

test("controls grow with their text at the largest system text size", async () => {
  const large = await openGallery("./font-scale-controls.fixture.tsx", {
    fontScale: 3.12,
    height: 4000,
  });
  // Field controls without their own text line (the native inputs) read the same step's field line.
  const fieldLines = Object.fromEntries(
    sizes.map((size) => [size, textLineHeight(nodeOf(large, `select-${size}`))]),
  ) as Record<(typeof sizes)[number], number>;

  for (const family of families) {
    for (const size of sizes) {
      const id = `${family}-${size}`;
      const root = nodeOf(large, id);
      const line = textLineHeight(root) || fieldLines[size];
      expect({ id, line }).not.toEqual({ id, line: 0 });
      expect(root.frame.height).toBeGreaterThan(0);
      expect(root.frame.height).toBeGreaterThanOrEqual(line);
      expect(root.frame.height).toBeGreaterThan(standardHeights[size]);
      expect(root.hidden).toBe(false);
      expect(root.clipped).toBe(false);
      for (const node of inside(large, id)) {
        if (node.hidden) continue;
        expect({ id, type: node.type, clipped: node.clipped }).toEqual({
          id,
          type: node.type,
          clipped: false,
        });
        if (node.type === "text") {
          expect(node.frame.y).toBeGreaterThanOrEqual(root.frame.y - 0.5);
          expect(node.frame.y + node.frame.height).toBeLessThanOrEqual(
            root.frame.y + root.frame.height + 0.5,
          );
        }
      }
    }
  }
  expect(ids.length).toBe(27);
});
