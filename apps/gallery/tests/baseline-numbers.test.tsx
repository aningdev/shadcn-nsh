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

test("Stat, Table and Progress keep true minus, em dash and locale-formatted strings", async () => {
  const app = await open("./baseline-numbers.fixture.tsx", {
    platform: "macos",
    width: 390,
    height: 1400,
  });
  for (const line of ["−1.234,50 €", "−12 %", "—", "1,2 Mio.", "−1.234,50", "1.234,50"]) {
    expect(app.texts()).toContain(line);
  }
  expect(inside(app, "progress-empty").some((node) => node.type === "text")).toBe(true);
});

test("tabular figures give 111 and 888 the same width in Stat, Table and Progress", async () => {
  const app = await open("./baseline-numbers.fixture.tsx", {
    platform: "macos",
    width: 390,
    height: 1400,
  });
  expect(app.layout("id:stat-num-a")?.width).toBe(app.layout("id:stat-num-b")?.width);

  const cellWidth = (id: string) =>
    inside(app, id).find((node) => node.type === "text")?.frame.width ?? 0;
  expect(cellWidth("cell-num-a")).toBeGreaterThan(0);
  expect(cellWidth("cell-num-a")).toBe(cellWidth("cell-num-b"));

  const progressWidth = (id: string) =>
    inside(app, id).find((node) => node.type === "text")?.frame.width ?? 0;
  expect(progressWidth("progress-a")).toBeGreaterThan(0);
  expect(progressWidth("progress-a")).toBe(progressWidth("progress-b"));
});

// Observed: defaultValue={-42} renders "-42" with ASCII hyphen-minus, because nsh/base's NumberInput
// formats its own field and exposes no format prop. number-input.tsx is allowed but has no hook to
// change the displayed text without rebuilding the field; tracked as unresolved against nsh/base.
test.todo("NumberInput shows a negative value with the true minus");
