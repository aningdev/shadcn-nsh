import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

type Tree = ReturnType<Awaited<ReturnType<typeof openGallery>>["layoutTree"]>[number];

const walk = (nodes: Tree[], visit: (node: Tree) => void) => {
  for (const node of nodes) {
    visit(node);
    walk(node.children, visit);
  }
};

const byTestID = (app: Awaited<ReturnType<typeof openGallery>>, testID: string): Tree => {
  const found = app.layoutTree().flatMap((node) => {
    const out: Tree[] = [];
    walk([node], (child) => {
      if (child.testID === testID) out.push(child);
    });
    return out;
  })[0];
  if (!found) throw new Error(`missing layout node ${testID}`);
  return found;
};

const descendants = (node: Tree): Tree[] => {
  const out: Tree[] = [];
  walk(node.children, (child) => out.push(child));
  return out;
};

const movingBars = (app: Awaited<ReturnType<typeof openGallery>>) => {
  const progress = byTestID(app, "platform-progress");
  const width = progress.frame.width;
  const height = progress.frame.height;
  return descendants(progress)
    .filter((node) => !node.hidden && node.type === "view")
    .filter((node) => node.frame.height === height && node.frame.width < width - 1)
    .map((node) => Math.round((node.frame.width / width) * 1000) / 1000);
};

test("spinner shapes and indeterminate progress sweeps follow the active theme", async () => {
  const app = await openGallery("./platform-shapes.fixture.tsx");
  const spinner = () => byTestID(app, "platform-spinner");
  const hasCanvas = () =>
    descendants(spinner()).some((node) => node.type === "canvas" && !node.hidden);

  // nsh-gallery: ring view, one sweeping bar.
  expect(app.texts()).toContain("theme:build-time");
  expect(spinner().frame).toMatchObject({ width: 40, height: 40 });
  expect(hasCanvas()).toBe(false);
  const baseBars = movingBars(app);
  expect(baseBars).toHaveLength(1);
  expect(Math.abs(baseBars[0]! - 1 / 3) < 0.005).toBe(true);

  // Apple: canvas petals, one sweeping bar.
  await app.press("id:platform-apple");
  await app.waitFor("text:theme:apple");
  expect(spinner().frame).toMatchObject({ width: 40, height: 40 });
  expect(hasCanvas()).toBe(true);
  const appleBars = movingBars(app);
  expect(appleBars).toHaveLength(1);
  expect(Math.abs(appleBars[0]! - 1 / 3) < 0.005).toBe(true);

  // WinUI: canvas arc, two sweeping bars (40% and 60% of the track).
  await app.press("id:platform-winui");
  await app.waitFor("text:theme:winui");
  expect(spinner().frame).toMatchObject({ width: 40, height: 40 });
  expect(hasCanvas()).toBe(true);
  const winuiBars = movingBars(app).toSorted((a, b) => a - b);
  expect(winuiBars).toHaveLength(2);
  expect(Math.abs(winuiBars[0]! - 0.4) < 0.005).toBe(true);
  expect(Math.abs(winuiBars[1]! - 0.6) < 0.005).toBe(true);

  app.dispose();
});
