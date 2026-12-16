// An icon's two renderings: the canvas calls `drawIcon` makes for a node, and the SVG `iconImage`
// hands an `Image` (its geometry, the attributes it drops, and the ink and weight it is given).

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

const { drawIcon, iconImage } = await import("../lib/icons");
type IconNode = Parameters<typeof drawIcon>[0];

type Recorder = {
  calls: string[];
  beginPath: () => void;
  moveTo: (x: number, y: number) => void;
  lineTo: (x: number, y: number) => void;
  closePath: () => void;
  arc: (x: number, y: number, r: number, start: number, end: number) => void;
  ellipse: (
    x: number,
    y: number,
    rx: number,
    ry: number,
    rotation: number,
    start: number,
    end: number,
  ) => void;
  roundRect: (x: number, y: number, w: number, h: number, radius?: number) => void;
  stroke: (path?: string) => void;
  fill: (path?: string) => void;
};

function recorder(): Recorder {
  const calls: string[] = [];
  const at = (...values: number[]) => values.map(String).join(" ");
  return {
    calls,
    beginPath: () => calls.push("beginPath"),
    moveTo: (x, y) => calls.push(`moveTo ${at(x, y)}`),
    lineTo: (x, y) => calls.push(`lineTo ${at(x, y)}`),
    closePath: () => calls.push("closePath"),
    arc: (x, y, radius, start, end) => calls.push(`arc ${at(x, y, radius, start, end)}`),
    ellipse: (x, y, rx, ry, rotation, start, end) =>
      calls.push(`ellipse ${at(x, y, rx, ry, rotation, start, end)}`),
    roundRect: (x, y, w, h, radius) => calls.push(`roundRect ${at(x, y, w, h, radius ?? 0)}`),
    stroke: (path) => calls.push(path == null ? "stroke" : `stroke ${path}`),
    fill: (path) => calls.push(path == null ? "fill" : `fill ${path}`),
  };
}

const drawn = (icon: IconNode, fill = false) => {
  const canvas = recorder();
  drawIcon(icon, canvas, { fill, path: (d: string) => `path(${d})` });
  return canvas.calls;
};

const TURN = String(Math.PI * 2);
const CHECK: IconNode = [["path", { d: "M20 6 9 17l-5-5" }]];

function svgOf(url: string): string {
  const prefix = "data:image/svg+xml,";
  expect(url.startsWith(prefix)).toBe(true);
  return decodeURIComponent(url.slice(prefix.length));
}

test("drawIcon strokes every path of a node in order", () => {
  expect(drawn([["path", { d: "M5 5h14" }]])).toEqual(["stroke path(M5 5h14)"]);
  expect(
    drawn([
      ["path", { d: "M0 0h1" }],
      ["path", { d: "M2 2h3" }],
    ]),
  ).toEqual(["stroke path(M0 0h1)", "stroke path(M2 2h3)"]);
});

test("drawIcon draws circles and ellipses as full arcs", () => {
  expect(drawn([["circle", { cx: "12", cy: "12", r: "10" }]])).toEqual([
    "beginPath",
    `arc 12 12 10 0 ${TURN}`,
    "stroke",
  ]);
  expect(drawn([["ellipse", { cx: "12", cy: "5", rx: "6", ry: "2" }]])).toEqual([
    "beginPath",
    `ellipse 12 5 6 2 0 0 ${TURN}`,
    "stroke",
  ]);
});

test("drawIcon rounds a rect by its rx, and squares one without", () => {
  expect(drawn([["rect", { x: "3", y: "4", width: "18", height: "16", rx: "2" }]])).toEqual([
    "beginPath",
    "roundRect 3 4 18 16 2",
    "stroke",
  ]);
  expect(drawn([["rect", { x: "3", y: "4", width: "18", height: "16" }]])).toEqual([
    "beginPath",
    "roundRect 3 4 18 16 0",
    "stroke",
  ]);
});

test("drawIcon draws lines, polylines and closed polygons", () => {
  expect(drawn([["line", { x1: "4", y1: "12", x2: "20", y2: "12" }]])).toEqual([
    "beginPath",
    "moveTo 4 12",
    "lineTo 20 12",
    "stroke",
  ]);
  const points = "4,6 20,6 20,18";
  expect(drawn([["polyline", { points }]])).toEqual([
    "beginPath",
    "moveTo 4 6",
    "lineTo 20 6",
    "lineTo 20 18",
    "stroke",
  ]);
  expect(drawn([["polygon", { points }]])).toEqual([
    "beginPath",
    "moveTo 4 6",
    "lineTo 20 6",
    "lineTo 20 18",
    "closePath",
    "stroke",
  ]);
});

test("drawIcon fills instead of stroking when asked, and drops what it cannot draw", () => {
  expect(
    drawn(
      [
        ["path", { d: "M5 5h14" }],
        ["circle", { cx: "12", cy: "12", r: "2" }],
      ],
      true,
    ),
  ).toEqual(["fill path(M5 5h14)", "beginPath", `arc 12 12 2 0 ${TURN}`, "fill"]);
  expect(
    drawn([
      ["style", { d: "irrelevant" }],
      ["polyline", { points: "4,6" }],
    ]),
  ).toEqual([]);
});

test("iconImage writes the node as a 24-point stroke SVG", () => {
  expect(svgOf(iconImage(CHECK))).toBe(
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
  );
});

test("iconImage keeps each node's own attributes and drops the undefined ones", () => {
  const svg = svgOf(
    iconImage([
      ["circle", { cx: 12, cy: 12, r: 10, fill: "currentColor" }],
      ["path", { d: "M8 12h8" }],
    ]),
  );
  expect(svg).toContain('<circle cx="12" cy="12" r="10" fill="currentColor"/>');
  expect(svg).toContain('<path d="M8 12h8"/>');
  expect(svgOf(iconImage([["path", { d: "M0 0", opacity: undefined }]]))).toContain(
    '<path d="M0 0"/>',
  );
});

test("iconImage takes an ink and a weight over the node's own", () => {
  const svg = svgOf(iconImage(CHECK, { weight: 3, ink: "#000" }));
  expect(svg).toContain('stroke="#000"');
  expect(svg).toContain('stroke-width="3"');
  expect(svg).not.toContain("currentColor");
});
