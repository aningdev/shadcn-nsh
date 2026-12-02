/**
 * An icon from a string: the same `Icon` and the same `icon` props take an image source (an icon
 * set's SVG `data:` URI) as a lucide node, at the size and in the tint the component asks for.
 */
import { expect, open, test } from "nsh/test";

test("a string icon draws an image at the icon's size", async () => {
  const app = await open("./icon-source.fixture.tsx");
  expect(app.layout("id:string-box")?.width).toBe(24);
  expect(app.layout("id:string-box")?.height).toBe(24);
  await app.press("text:Flip size");
  await app.waitUntil(() => app.layout("id:string-box")?.height === 40);
  expect(app.layout("id:string-box")?.width).toBe(40);
  expect(app.layout("id:string-box")?.height).toBe(40);
});

test("a button's string icon takes the room of an icon, not of no icon", async () => {
  const app = await open("./icon-source.fixture.tsx");
  const label = (id: string) => app.layout(`id:${id} >> text:Search`)?.x;
  // The icon sits before the label, so the label starts where the icon and its gap end, and a
  // button with no icon starts it earlier.
  expect(label("button-string")).toBe(label("button-node"));
  expect(label("button-string")).not.toBe(label("button-none"));
});
