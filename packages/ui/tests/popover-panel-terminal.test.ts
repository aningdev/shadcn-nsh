// In the terminal a popup is its line alone. PopoverContent draws its panel through `PopIn`
// (`popupSurface({ part: "popover" })`); PopoverPanel draws through `resolveSurface` and
// `popoverSurface` with `layerHost("popover")`. Both must come out as the same border-only box.

import { expect, mock, test } from "bun:test";

await mock.module("react/jsx-dev-runtime", () => ({ jsxDEV: () => null, Fragment: null }));
await mock.module("react/jsx-runtime", () => ({
  jsx: () => null,
  jsxs: () => null,
  Fragment: null,
}));

import { installNshMock } from "../../theme/tests/runtime-json-harness";

await installNshMock({ desktop: true, idiom: "terminal" });
await mock.module("nsh/base", () => ({}));
await mock.module("nsh/desktop", () => ({}));
await mock.module("nsh/mobile", () => ({}));

const { layerHost, resolveSurface } = await import("../../theme/runtime/surfaces");
const { popupContentLook } = await import("../lib/layer");
const { popupSurface } = await import("../lib/popup");

test("PopoverPanel draws the PopoverContent panel look in the terminal", () => {
  const panel = popupSurface({ part: "popover", host: layerHost("popover") });
  const content = popupSurface({ part: "popover" });
  expect(panel).toEqual(content);
  expect(panel.boxShadow).toBeUndefined();
  expect(panel.backgroundColor).toBeUndefined();
  expect(panel.borderColor).toBeTruthy();
  expect(panel.padding).toBe(4);
  const panelLook = resolveSurface({
    layer: "popover",
    part: "popover",
    host: layerHost("popover"),
  });
  const contentLook = popupContentLook(
    resolveSurface({ layer: "popover", part: "popover", host: "popup" }),
  );
  expect(panelLook.materialStyle).toEqual(contentLook.materialStyle);
  expect(panelLook.platformProps).toEqual(contentLook.platformProps);
});
