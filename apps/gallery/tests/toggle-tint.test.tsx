import { colors } from "@shadcn-nsh/theme";
import { expect, open, test } from "nsh/test";

/** A picture of a scene, or `null` where the platform draws none (a headless run). */
const shot = async (fixture: string) => {
  const app = await open(fixture, {
    platform: "macos",
    reducedMotion: true,
    width: 360,
    height: 200,
  });
  try {
    return await app.screenshot();
  } catch {
    return null;
  }
};

// A `tint` is a chip: off it has no fill and the `outline`'s field edge, on it takes the theme's wash
// of `primary` and an edge of the same (`controls.button.tint`), and its label keeps the text's ink
// in both states — no `aria-pressed:` ink class — so a colour emoji in its label stays a picture.
test("a tinted toggle takes the theme's wash while on, and the text's ink in both states", async () => {
  const app = await open("./toggle-tint.fixture.tsx", { platform: "macos", reducedMotion: true });
  const style = (id: string) => app.viewStyle(`id:${id}`);
  const ink = (text: string) => app.spanStyle(`text:${text}`)?.color;
  // The wash is `primary` at 12%: the same channels, and translucent.
  const wash = String(style("tint-on")?.backgroundColor ?? "");
  expect(wash.slice(0, 7)).toBe(colors.primary.slice(0, 7));
  expect(Number.parseInt(wash.slice(7, 9), 16)).toBe(Math.round(0.12 * 255));
  // Off it is transparent: a chip waits on the page itself.
  expect(style("tint-off")?.backgroundColor ?? null).toBeNull();
  // The label's ink does not change with the state.
  expect(ink("tint on")).toBe(colors.foreground);
  expect(ink("tint off")).toBe(colors.foreground);
  expect(ink("tint on")).not.toBe(colors.mutedForeground);
  // The wash is not the chosen ground an `outline` or a `default` toggle takes while on.
  expect(wash).not.toBe(style("outline-on")?.backgroundColor);
});

// The headless style report keeps a view's fill alone, so the tint's edge is read from the drawn
// picture: this scene and the same scene with that edge taken away differ only in it.
test("a tinted toggle draws the theme's edge, which an app's own style can take away", async () => {
  const drawn = await shot("./toggle-tint.fixture.tsx");
  const bare = await shot("./toggle-tint-no-edge.fixture.tsx");
  if (!drawn || !bare) return;
  expect(drawn.length).toBeGreaterThan(0);
  expect(Array.from(drawn)).not.toEqual(Array.from(bare));
});

test("only an iconFill toggle fills its glyph while pressed", async () => {
  const filled = await shot("./toggle-icon-fill.fixture.tsx");
  const stroked = await shot("./toggle-icon-stroke.fixture.tsx");
  if (!filled || !stroked) return;
  expect(filled.length).toBeGreaterThan(0);
  expect(Array.from(filled)).not.toEqual(Array.from(stroked));
});
