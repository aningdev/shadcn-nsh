import { expect, open, test } from "nsh/test";
import type { App, LayoutTreeNode } from "nsh/test";

const sizes = ["sm", "default", "lg"] as const;

function findNode(node: LayoutTreeNode, testID: string): LayoutTreeNode | undefined {
  if (node.testID === testID) return node;
  for (const child of node.children) {
    const found = findNode(child, testID);
    if (found) return found;
  }
  return undefined;
}

function cells(app: App, testID: string) {
  const root = findNode({ ...app.layoutTree()[0] }, testID);
  if (!root) return [];
  return root.children[0].children.map((node) => ({
    width: node.frame.width,
    height: node.frame.height,
  }));
}

for (const platform of ["macos", "ios"] as const) {
  const base = platform === "macos" ? { width: 36, height: 44 } : { width: 44, height: 52 };

  test(`otp cells step one even size at a time and keep the default geometry (${platform})`, async () => {
    const app = await open("./otp-sizes.fixture.tsx", {
      platform,
      colorScheme: "light",
      width: 390,
      height: 400,
    });

    for (const [index, size] of sizes.entries()) {
      const step = index - 1;
      const expected = { width: base.width + 4 * step, height: base.height + 4 * step };
      expect(cells(app, `otp-${size}`)).toEqual([expected, expected]);
    }
  });
}
