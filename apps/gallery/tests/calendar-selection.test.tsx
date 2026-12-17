import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

// A selected day's square and its number share a centre in a CJK locale: a fallback font's taller
// natural leading otherwise pushes the number below the square's middle.
test("a selected calendar day centres its number (zh-CN)", async () => {
  const app = await openGallery("./calendar-selection.fixture.tsx", { locale: "zh-CN" });
  const number = app.layout("text:10");
  if (!number) throw new Error("missing selected day's number");
  type Node = ReturnType<typeof app.layoutTree>[number];
  const pairs: Array<{ square: Node["frame"]; text: Node["frame"] }> = [];
  const walk = (nodes: Node[], ancestors: Node[]) => {
    for (const node of nodes) {
      if (
        node.type === "text" &&
        Math.abs(node.frame.x - number.x) < 0.01 &&
        Math.abs(node.frame.y - number.y) < 0.01 &&
        Math.abs(node.frame.width - number.width) < 0.01 &&
        Math.abs(node.frame.height - number.height) < 0.01
      ) {
        for (let i = ancestors.length - 1; i >= 0; i--) {
          const a = ancestors[i]!;
          if (
            a.type === "view" &&
            Math.abs(a.frame.width - a.frame.height) < 0.01 &&
            a.frame.width > 0
          ) {
            pairs.push({ square: a.frame, text: node.frame });
            break;
          }
        }
      }
      walk(node.children, [...ancestors, node]);
    }
  };
  walk(app.layoutTree(), []);
  const pair = pairs[0];
  if (!pair) throw new Error("missing the selected day's square and number");
  const { square, text } = pair;
  const squareCentre = { x: square.x + square.width / 2, y: square.y + square.height / 2 };
  const textCentre = { x: text.x + text.width / 2, y: text.y + text.height / 2 };
  expect(Math.abs(squareCentre.x - textCentre.x)).toBeLessThan(0.01);
  expect(Math.abs(squareCentre.y - textCentre.y)).toBeLessThan(0.01);
  app.dispose();
});
