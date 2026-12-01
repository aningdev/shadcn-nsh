import { expect, open, test } from "nsh/test";

const read = (texts: string[], key: string) =>
  texts.find((t) => t.startsWith(`${key}:`))?.slice(key.length + 1);

const LIGHT = "oklch(0.50123 0.1 200)";
const DARK = "oklch(0.60123 0.1 100)";

/** The resolved colour as the arbitrary class names it: underscores for the spaces. */
const asClass = (color: string) => color.replace(/\s+/g, "_");

// A per-appearance `oklch()` edge, not a palette-token name, still reaches a border class: the
// class names the resolved colour, so both sides and the bottom draw what the appearance resolves.
for (const [scheme, color] of [
  ["light", LIGHT],
  ["dark", DARK],
] as const) {
  test(`an oklch, per-mode field edge resolves to a border class, ${scheme}`, async () => {
    const app = await open("./theme-edge.fixture.tsx", { colorScheme: scheme });
    expect(read(app.texts(), "side")).toBe(`border-[color:${asClass(color)}]`);
    expect(read(app.texts(), "bottom")).toBe(`border-b-[color:${asClass(color)}]`);
  });
}

// `disabled: "none"` is a box with no edge, not the enabled edge over again.
test("a choice's disabled edge written none draws no edge", async () => {
  const app = await open("./theme-edge.fixture.tsx");
  expect(read(app.texts(), "enabled")).not.toBe("none");
  expect(read(app.texts(), "width")).not.toBe("0");
  expect(read(app.texts(), "disabled")).toBe("none");
});
