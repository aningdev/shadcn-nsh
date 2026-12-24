import { expect, test } from "nsh/test";

import { openGallery, read } from "./kit";

const transparent = (color: string) => color === "transparent" || /^#([0-9a-f]{6})00$/i.test(color);
const drawnEdges = (colors: string[] | null | undefined) =>
  (colors ?? []).filter((color) => !transparent(color));

const themes = [
  { button: null, name: "build-time", id: "build-time" },
  { button: "Theme gallery", name: "Gallery", id: "nsh-gallery" },
  { button: "Theme shadcn", name: "shadcn", id: "shadcn" },
  { button: "Theme heroui", name: "HeroUI", id: "heroui" },
  { button: "Theme apple", name: "apple", id: "apple" },
  { button: "Theme material", name: "material", id: "material" },
  { button: "Theme winui", name: "winui", id: "winui" },
] as const;

test("a soft field rests on its theme's tint with no drawn edge, unlike the default and ghost fields", async () => {
  const app = await openGallery("./input-soft.fixture.tsx", { height: 900 });
  await app.setViewport(900, 900);

  const soft = app.viewStyle("id:soft");
  const plain = app.viewStyle("id:plain");
  const ghost = app.viewStyle("id:ghost");
  expect(soft?.backgroundColor).toBeDefined();
  expect(plain?.backgroundColor).toBeDefined();
  expect(soft?.backgroundColor).not.toBe(plain?.backgroundColor);
  // Ghost draws no resting fill at all.
  expect(ghost?.backgroundColor).toBeUndefined();
  // The soft frame keeps the field's edge widths but every side is transparent: no drawn edge.
  expect(soft?.borderWidths).toEqual(plain?.borderWidths);
  expect(drawnEdges(soft?.borderColors)).toEqual([]);
  expect(drawnEdges(plain?.borderColors).length).toBe(4);
  expect(drawnEdges(ghost?.borderColors)).toEqual([]);
});

test("a soft field deepens its fill under the pointer without drawing an edge", async () => {
  const app = await openGallery("./input-soft.fixture.tsx", { height: 900 });
  await app.setViewport(900, 900);
  const rest = app.viewStyle("id:soft")?.backgroundColor;
  await app.hover("id:soft");
  await app.waitUntil(() => app.viewStyle("id:soft")?.backgroundColor !== rest);
  const hover = app.viewStyle("id:soft");
  expect(hover?.backgroundColor).toBeDefined();
  expect(hover?.backgroundColor).not.toBe(rest);
  expect(drawnEdges(hover?.borderColors)).toEqual([]);
});

test("a soft field keeps its fill with the keys and lights its focus edge and ring", async () => {
  const app = await openGallery("./input-soft.fixture.tsx", { height: 900 });
  await app.setViewport(900, 900);
  const rest = app.viewStyle("id:soft");
  await app.type("id:soft", "a");
  await app.waitUntil(() => drawnEdges(app.viewStyle("id:soft")?.borderColors).length > 0);
  const focused = app.viewStyle("id:soft");
  // The focus edge is the field's primary ink, not the resting transparent edge.
  expect(drawnEdges(focused?.borderColors).length).toBe(4);
  expect(focused?.borderColors?.[0]).not.toBe(rest?.borderColors?.[0]);
  // Soft keeps its own resting fill under focus instead of taking the theme's focus ground.
  expect(focused?.backgroundColor).toBe(rest?.backgroundColor);
});

test("InputGroup passes soft to its frame, and the control inside draws nothing", async () => {
  const app = await openGallery("./input-soft.fixture.tsx", { height: 900 });
  await app.setViewport(900, 900);
  const soft = app.viewStyle("id:soft-group");
  const plain = app.viewStyle("id:plain-group");
  const field = app.viewStyle("id:soft");
  expect(soft?.backgroundColor).toBe(field?.backgroundColor);
  expect(soft?.backgroundColor).not.toBe(plain?.backgroundColor);
  expect(drawnEdges(soft?.borderColors)).toEqual([]);
  expect(drawnEdges(plain?.borderColors).length).toBe(4);
  expect(app.viewStyle("id:soft-group-input")?.backgroundColor).toBeUndefined();
});

test("a soft field keeps its invalid edge and disabled fade", async () => {
  const app = await openGallery("./input-soft.fixture.tsx", { height: 900 });
  await app.setViewport(900, 900);
  const invalid = app.viewStyle("id:soft-invalid");
  expect(drawnEdges(invalid?.borderColors).length).toBe(4);
  expect(invalid?.backgroundColor).toBeDefined();
  const disabled = app.viewStyle("id:soft-disabled");
  expect(disabled?.backgroundColor).toBeDefined();
  expect(disabled?.effectiveOpacity).toBe(0.5);
});

for (const scheme of ["light", "dark"] as const) {
  test(`every theme gives soft its own face, distinct from the default field, ${scheme}`, async () => {
    const app = await openGallery("./input-soft.fixture.tsx", {
      colorScheme: scheme,
      height: 900,
    });
    await app.setViewport(900, 900);
    for (const theme of themes) {
      if (theme.button) {
        await app.press(`text:${theme.button}`);
        await app.waitUntil(() => app.texts().includes(`theme:${theme.id}`));
      }
      const probes = app.texts();
      const softFace = read(probes, "soft");
      const face = read(probes, "face");
      expect(softFace).not.toBe(face);
      expect(softFace).not.toBe("");
      const softFill = app.viewStyle("id:soft")?.backgroundColor;
      const plainFill = app.viewStyle("id:plain")?.backgroundColor;
      expect(softFill).toBeDefined();
      if (theme.id === "material") expect(plainFill).toBeUndefined();
      else expect(plainFill).toBeDefined();
      expect(softFill).not.toBe(plainFill);
      expect(drawnEdges(app.viewStyle("id:soft")?.borderColors)).toEqual([]);
    }
  });
}
