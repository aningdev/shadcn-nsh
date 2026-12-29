// The look core's merge rules: a tailwind part added to a base's part, a null removing one, and a
// map merged key by key without touching the base it came from; the look's split into classes and
// the style a class cannot say; and the one writer of a self-drawn part's accessibility state.

import { expect, mock, test } from "bun:test";

await mock.module("react/jsx-dev-runtime", () => ({ jsxDEV: () => null, Fragment: null }));
await mock.module("react/jsx-runtime", () => ({
  jsx: () => null,
  jsxs: () => null,
  Fragment: null,
}));
await mock.module("nsh", () => ({
  platform: {
    desktop: true,
    ios: false,
    android: false,
    macos: true,
    windows: false,
    linux: false,
  },
  reduceMotion: () => false,
  fontScale: () => 1,
  split: (props: Record<string, unknown>, keys: string[]) => [
    Object.fromEntries(keys.map((key) => [key, props[key]])),
    Object.fromEntries(Object.entries(props).filter(([key]) => !keys.includes(key))),
  ],
  effect: () => {},
  cleanup: () => {},
  inputModality: () => null,
  signal: (value: unknown) => Object.assign(() => value, { set: () => {} }),
  computed: (fn: unknown) => fn,
  untracked: (fn: () => unknown) => fn(),
  createAnimatedValue: () => ({ set: () => {}, get: () => 0, keyframes: () => {}, stop: () => {} }),
  createMotion: () => ({}),
  token: (value: unknown) => value,
  windowSize: () => ({ width: 1024, height: 768 }),
  setTheme: () => {},
  theme: () => "light",
  shadersAvailable: () => false,
  horizontalSizeClass: () => "regular",
  batch: (fn: () => unknown) => fn(),
  context: (initial: unknown) => () => initial,
  announce: () => {},
  Path2D: class {
    constructor(_d?: string) {}
  },
  Overlay: () => null,
  Shader: () => null,
  ShaderEffect: () => null,
  Clipboard: {},
  ScreenTransition: () => null,
  colorScheme: () => "light",
  accentColor: () => null,
  pixelRatio: () => 2,
  Text: () => null,
  View: () => null,
  Image: () => null,
  Canvas: () => null,
  Easing: Object.assign((t: number) => t, {
    bezier: () => (t: number) => t,
    cubic: (t: number) => t,
    in: (fn: unknown) => fn,
    inOut: (fn: unknown) => fn,
    out: (fn: unknown) => fn,
  }),
}));
await mock.module("nsh/mobile", () => ({
  Haptics: { impact: () => {}, selection: () => {}, notification: () => {} },
  isAvailable: () => true,
}));
await mock.module("nsh/base", () => ({}));

const {
  mergeClasses,
  lookClasses,
  lookStateClass,
  tintClass,
  stateProps,
  strokeWidthClass,
  hairlineSize,
} = await import("../lib/look");
import type { AccessibilityState } from "nsh";

import type { PartMap } from "../lib/look";

type Look = {
  root?: string | null;
  content?: string | null;
  caret?: string | null;
  nodes?: PartMap;
  marks?: PartMap;
};

const look: Look = {
  root: "flex",
  content: "gap-3 px-6 py-5",
  caret: "w-px",
  nodes: { paragraph: "leading-relaxed", "heading[level=2]": "text-2xl" },
  marks: { bold: "font-bold", italic: "italic" },
};

test("mergeClasses keeps a base with no patch, and appends a part's class", () => {
  expect(mergeClasses(look)).toEqual(look);
  expect(mergeClasses(look, null)).toEqual(look);
  expect(mergeClasses(look, { root: "p-4" })).toEqual({ ...look, root: "flex p-4" });
});

test("mergeClasses reads a look's getters again on each call", () => {
  let fill = "bg-light";
  const themed: Look = {
    get root() {
      return fill;
    },
  };
  const light = mergeClasses(themed);
  fill = "bg-dark";
  expect(light).toEqual({ root: "bg-light" });
  expect(mergeClasses(themed)).toEqual({ root: "bg-dark" });
});

test("mergeClasses drops a part set to null and leaves one left undefined", () => {
  expect(mergeClasses(look, { caret: null, content: undefined })).toEqual({
    root: "flex",
    content: "gap-3 px-6 py-5",
    nodes: look.nodes,
    marks: look.marks,
  });
});

test("mergeClasses merges the part maps key by key", () => {
  expect(
    mergeClasses(look, {
      nodes: { paragraph: "text-xl", blockquote: "italic" },
      marks: { bold: null, link: "underline" },
    }),
  ).toEqual({
    root: "flex",
    content: "gap-3 px-6 py-5",
    caret: "w-px",
    nodes: {
      paragraph: "leading-relaxed text-xl",
      "heading[level=2]": "text-2xl",
      blockquote: "italic",
    },
    marks: { italic: "italic", link: "underline" },
  });
});

test("mergeClasses does not mutate the base it merges into", () => {
  mergeClasses(look, { nodes: { paragraph: "text-xl" } });
  expect(look.nodes).toEqual({ paragraph: "leading-relaxed", "heading[level=2]": "text-2xl" });
});

test("lookClasses writes a look's fill, edge, corner and ink as classes and keeps the rest", () => {
  const split = lookClasses({
    backgroundColor: "#ffffff",
    borderColor: "#0000001a",
    borderWidth: 1,
    borderTopStartRadius: 8,
    borderBottomStartRadius: 0,
    color: "#8a8a8aff",
    opacity: 0.5,
    borderCurve: "continuous",
    boxShadow: "0 1px 2px #0000001a",
  });
  expect(split.class).toBe(
    "bg-[#ffffff] border-[#0000001a] border-[1px] rounded-ss-[8px] rounded-es-[0px] text-[#8a8a8aff] opacity-[0.5]",
  );
  // What a class cannot say stays a style, and nothing else does.
  expect(Object.entries(split.rest ?? {})).toEqual([
    ["borderCurve", "continuous"],
    ["boxShadow", "0 1px 2px #0000001a"],
  ]);
});

test("lookClasses puts a state in front of every class, and splits nothing from nothing", () => {
  expect(lookClasses({ backgroundColor: "#fff" }, "hover").class).toBe("hover:bg-[#fff]");
  expect(lookClasses({ backgroundColor: "#fff" }, "hover").rest).toBeUndefined();
  expect(lookClasses(null)).toEqual({ class: "", rest: undefined });
});

test("lookClasses writes a gradient as a background-image class, and none as bg-none", () => {
  expect(
    lookClasses({
      backgroundImage: "linear-gradient(180deg, #fff 0%, #000 100%)",
      backgroundColor: "#fff",
    }).class,
  ).toBe("bg-[linear-gradient(180deg,_#fff_0%,_#000_100%)] bg-[#fff]");
  expect(lookClasses({ backgroundImage: "none" }).class).toBe("bg-none");
  expect(lookClasses({ backgroundImage: "none" }, "checked").class).toBe("checked:bg-none");
});

test("lookClasses keeps several gradients over each other as a style, which a class cannot say", () => {
  const backgroundImage =
    "linear-gradient(180deg, #fff 0 1px, transparent 1px), repeating-linear-gradient(90deg, #000 0 8px, #fff 8px 10px)";
  const split = lookClasses({ backgroundImage, backgroundColor: "#fff" });
  expect(split.class).toBe("bg-[#fff]");
  expect(split.rest?.backgroundImage).toBe(backgroundImage);
});

test("lookStateClass emits the state's classes only while it is on", () => {
  expect(lookStateClass({ borderColor: "#fff" }, true, "checked")).toBe("checked:border-[#fff]");
  expect(lookStateClass({ borderColor: "#fff" }, false, "checked")).toBe("");
  expect(lookStateClass({ borderColor: "#fff" }, true)).toBe("border-[#fff]");
  expect(lookStateClass(null, true)).toBe("");
});

test("tintClass keeps the tint classes of a class string, state variants too", () => {
  expect(tintClass("bg-card tint-destructive rounded-md hover:tint-[#fff]")).toBe(
    "tint-destructive hover:tint-[#fff]",
  );
  expect(tintClass("bg-card text-primary")).toBeUndefined();
  expect(tintClass(undefined)).toBeUndefined();
});

test("lookClasses writes a tint colour as a tint class", () => {
  expect(lookClasses({ tintColor: "#123456" }).class).toBe("tint-[#123456]");
});

test("strokeWidthClass writes the width the caller states on the side it names", () => {
  expect(strokeWidthClass("all", 1)).toBe("border-[1px]");
  expect(strokeWidthClass("bottom", 0.5)).toBe("border-b-[0.5px]");
  expect(strokeWidthClass("end", 1)).toBe("border-e-[1px]");
  expect(strokeWidthClass("start", 1)).toBe("border-s-[1px]");
});

test("hairlineSize writes a rule's height, or its width down a vertical rule", () => {
  expect(hairlineSize(1)).toBe("h-[1px]");
  expect(hairlineSize(0.5)).toBe("h-[0.5px]");
  expect(hairlineSize(0.5, "width")).toBe("w-[0.5px]");
});

test("stateProps states a part and leaves the accessibility tree alone by default", () => {
  expect(stateProps({ checked: true })).toEqual({
    accessibilityState: { checked: true },
  });
});

test("stateProps hides a decorative layer and keeps a non-decorative one in the tree", () => {
  expect(stateProps({ checked: true }, { decorative: true })).toEqual({
    accessibilityState: { checked: true },
    accessibilityElementsHidden: true,
    importantForAccessibility: "no-hide-descendants",
  });
  expect(stateProps({ checked: true }, { decorative: false })).toEqual({
    accessibilityState: { checked: true },
    accessibilityElementsHidden: false,
    importantForAccessibility: "auto",
  });
});

test("stateProps merges the app's state after the part's, so the app wins", () => {
  expect(
    stateProps(
      { current: "page", disabled: true },
      { accessibilityState: { selected: true, disabled: false } },
    ),
  ).toEqual({
    accessibilityState: { current: "page", disabled: false, selected: true },
  });
});

test("stateProps reads a state or option given as a function where it is spread", () => {
  let expanded = false;
  let app: AccessibilityState | undefined = { selected: true };
  const part = stateProps(() => ({ expanded }), { accessibilityState: () => app });
  expect(part.accessibilityState).toEqual({ expanded: false, selected: true });
  expanded = true;
  app = undefined;
  expect(part.accessibilityState).toEqual({ expanded: true });

  let decorative = true;
  const layer = stateProps({}, { decorative: () => decorative });
  expect(layer.accessibilityElementsHidden).toBe(true);
  expect(layer.importantForAccessibility).toBe("no-hide-descendants");
  decorative = false;
  expect(layer.accessibilityElementsHidden).toBe(false);
  expect(layer.importantForAccessibility).toBe("auto");
});
