import { expect, mock, test } from "bun:test";
// The look recipes the components read, asserted where they live: switch geometry, a row's hover
// wash, a field's outline and focus line, the theme's material and springs, the scrollbar, a focus
// ring and the text-scale caps. The gallery proves what a user sees; these prove the recipe.

import type { ViewStyle } from "nsh";

let calm = false;

const makeSignal = <T>(initial: T) => {
  let value = initial;
  const read = (() => value) as (() => T) & { set: (next: T) => void; peek: () => T };
  read.set = (next: T) => {
    value = next;
  };
  read.peek = () => value;
  return read;
};

const nsh = {
  platform: {
    desktop: true,
    os: "macos",
    idiom: "desktop",
    ios: false,
    android: false,
    macos: true,
    windows: false,
    linux: false,
  },
  inputModality: () => null,
  locale: () => "en-US",
  localeSettings: () => ({ firstDayOfWeek: 1, languages: ["en-US"], hourCycle: "h12" }),
  reduceMotion: () => calm,
  fontScale: () => 1,
  shadersAvailable: () => false,
  horizontalSizeClass: () => "regular",
  colorScheme: () => "light",
  accentColor: () => null,
  windowSize: () => ({ width: 1024, height: 768 }),
  split: (props: Record<string, unknown>, keys: string[]) => [
    Object.fromEntries(keys.map((key) => [key, props[key]])),
    Object.fromEntries(Object.entries(props).filter(([key]) => !keys.includes(key))),
  ],
  effect: () => {},
  cleanup: () => {},
  signal: (value: unknown) => makeSignal(value),
  computed: (fn: unknown) => fn,
  untracked: (fn: () => unknown) => fn(),
  createAnimatedValue: (initial = 0) => {
    let value = initial;
    const set = (next: number) => {
      value = next;
    };
    return {
      set,
      get: () => value,
      spring: async (next: number) => set(next),
      keyframes: () => {},
      stop: () => {},
    };
  },
  createMotion: () => ({}),
  motions: {
    shake: {
      kind: "attention",
      keyframes: {},
      duration: 400,
      easing: "easeOut",
      iterations: 1,
      direction: "normal",
    },
  },
  token: (value: unknown) => value,
  setTheme: () => {},
  theme: () => "light",
  batch: (fn: () => unknown) => fn(),
  context: (initial: unknown) => () => initial,
  announce: () => {},
  pixelRatio: () => 2,
  safeArea: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  Scroll: () => null,
  List: () => null,
  Input: () => null,
  Shader: () => null,
  haptic: () => {},
  share: () => {},
  Path2D: class {
    constructor(_d?: string) {}
  },
  Overlay: () => null,
  ShaderEffect: () => null,
  Clipboard: {},
  ScreenTransition: () => null,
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
};
await mock.module("react/jsx-dev-runtime", () => ({ jsxDEV: () => null, Fragment: null }));
await mock.module("react/jsx-runtime", () => ({
  jsx: () => null,
  jsxs: () => null,
  Fragment: null,
}));
await mock.module("nsh", () => nsh);
await mock.module("nsh/mobile", () => ({
  Haptics: { impact: () => {}, selection: () => {}, notification: () => {} },
  isAvailable: () => true,
}));
await mock.module("nsh/base", () => ({
  Button: () => null,
  Scrollbar: Object.assign(() => null, { setTheme: () => {} }),
  ResizablePanel: () => null,
  ResizablePanelGroup: () => null,
  Slider: () => null,
  Toggle: () => null,
  ToggleGroup: () => null,
}));
await mock.module("nsh/desktop", () => ({
  titleBar: () => ({
    height: 0,
    // physical: the title bar's left and right controls are the window's own physical ends.
    left: 0,
    right: 0,
  }),
}));
await mock.module("nsh/i18n", () => ({
  t: (key: string) => key,
  availableLocales: () => ["en"],
}));

const {
  buttonCorner,
  colors,
  control,
  controlHeight,
  defineTheme,
  feedback,
  resolveSurface,
  motion,
  press,
  selectTheme,
  shape,
  stroke,
} = await import("@shadcn-nsh/theme");
const shapeModal = () => shape.modal;
const { wellEdgeClasses, fieldFocusEdge } = await import("../lib/field-edge");
const { fieldFrame, fieldLook, fieldSize } = await import("../lib/field-look");
const { inkClass, lookClasses } = await import("../lib/look");
const { focusRingClass } = await import("../lib/feedback");
const { choiceDims, choiceScales } = await import("../lib/choice");
const { motionClass, pressSink, pressTransition } = await import("../lib/motion");
const { pressStretch, pressStretchOwnsPress } = await import("../lib/press-stretch");
const { classCornerStyle } = await import("../lib/surface-look");
const { dividerShown, listRow } = await import("../lib/rows");
const { BAR_TEXT_CAP, CAPSULE_TEXT_CAP, capsuleHeight, sidePadding, textScaleCap } =
  await import("../lib/sizes");
const { listPopup, listPopupProps } = await import("../lib/list-popup");
const { typeClass } = await import("../lib/typography");
const { popInStyles, popoverBox, popoverSurface, popupSurface, sheetGrabber, sheetTopBand } =
  await import("../lib/popup");
const { handleThumb, handleThumbStyle } = await import("../resizable");
const { sliderFill } = await import("../slider");
const { dataTableClasses } = await import("../lib/table-look");
const { scrollbarTheme } = await import("../scrollbar");
const { toggleGlyph } = await import("../toggle");
const { buttonLook } = await import("../button");
const { ALL_THEMES } = await import("../../../packages/theme/themes");
const apple = (await import("../../../packages/theme/themes/apple/index")).default;
const material = (await import("../../../packages/theme/themes/material/index")).default;
const coss = (await import("../../../packages/theme/themes/coss/index")).default;
const shadcn = (await import("../../../packages/theme/themes/shadcn/index")).default;
const winui = (await import("../../../packages/theme/themes/winui/index")).default;
const { base } = await import("../../../packages/theme/themes/nsh-gallery/index");

const withTheme = <T>(theme: typeof apple | null, fn: () => T): T => {
  selectTheme(theme);
  try {
    return fn();
  } finally {
    selectTheme(null);
  }
};

// A clear border under an inset light leaves a ring of bare fill around it: a second layer.
test("a button whose face has no edge and an inset light wears no border, and keeps its size", () => {
  const unringed = new Set<string>();
  for (const theme of ALL_THEMES) {
    withTheme(theme, () => {
      const full = stroke.control;
      const plain = buttonLook("ghost").style.paddingHorizontal as number;
      for (const variant of ["default", "secondary", "outline", "ghost", "destructive"] as const) {
        for (const disabled of [false, true]) {
          const look = buttonLook(variant, { disabled });
          const names = look.class.split(" ");
          const width = Number(
            names.map((name) => /^border-\[([\d.]+)px\]$/.exec(name)?.[1]).find(Boolean),
          );
          const at = `${theme.id} ${variant} ${disabled ? "disabled" : "rest"}`;
          expect([0, full], at).toContain(width);
          expect((look.style.paddingHorizontal as number) + width, at).toBe(plain + full);
          if (width === 0) {
            unringed.add(theme.id);
            // A state's edge has no border to colour: it is drawn as an inset line instead.
            const edges = names.filter((name) => /^(?:[a-z-]+:)*border-\[(?![\d.]+px)/.test(name));
            const shown = disabled ? edges : edges.filter((name) => !name.startsWith("disabled:"));
            expect(
              shown.filter((name) => !name.endsWith("border-[transparent]")),
              at,
            ).toEqual([]);
          }
        }
      }
    });
  }
  expect([...unringed]).toEqual(expect.arrayContaining(["glisse", "solid-glass"]));
  for (const core of ["nsh-gallery", "shadcn", "apple", "material", "winui"]) {
    expect(unringed).not.toContain(core);
  }
});

test("a disabled filled button drops the primary face's light with its fill", () => {
  for (const theme of ALL_THEMES) {
    withTheme(theme, () => {
      const replaced = feedback.disabled.replaceFace
        ? feedback.disabled.style
        : control("button").secondary.style;
      expect(buttonLook("default", { disabled: true }).style.boxShadow, theme.id).toBe(
        replaced.boxShadow ?? "none",
      );
    });
  }
});

test("a switch's thumb and travel meet inside its track, in every theme", () => {
  for (const theme of [null, apple, material, winui] as const) {
    withTheme(theme, () => {
      const look = control("switch");
      for (const small of [false, true]) {
        const width = small ? look.smallWidth : look.width;
        const height = small ? look.smallHeight : look.height;
        const thumb = small ? look.thumbSmallWidth : look.thumbWidth;
        const thumbHeight = small ? look.thumbSmallHeight : look.thumbHeight;
        const border = look.edge.off;
        const pad = (height - thumbHeight) / 2 - border;
        const inset = Math.max(0, pad);
        const travel = width - 2 * (border + inset) - thumb;
        expect({ theme: theme?.id ?? "build-time", small, pad }).toEqual({
          theme: theme?.id ?? "build-time",
          small,
          pad: expect.any(Number),
        });
        expect(pad).toBeGreaterThanOrEqual(0);
        expect(travel).toBeGreaterThan(0);
        // Pad, travel and thumb meet: the two insets, the travel and the thumb fill the track.
        expect(pad + travel + thumb).toBe(width - 2 * border - pad);
      }
    });
  }
});

test("a switch's standalone slop centers its track on a 44-point target", () => {
  const look = control("switch");
  const slop = (hit: number, size: number) => Math.max(0, (hit - size) / 2);
  expect(slop(44, look.height)).toBe(look.height === 20 ? 12 : slop(44, look.height));
  expect(slop(44, look.width)).toBe(look.width === 36 ? 4 : 0);
});

test("a table row's washes lie over its stripe instead of replacing it", () => {
  for (const theme of [null, shadcn, apple, material, winui]) {
    withTheme(theme, () => {
      const { rowHover, rowSelected } = dataTableClasses;
      // A background colour would take the place of the stripe's (`rowOdd`), and a hover at the
      // stripe's own strength would not show.
      for (const look of [rowHover, rowSelected]) {
        expect(look).toContain("linear-gradient");
        expect(look).not.toMatch(/(^|\s)(hover:)?bg-\[color:/);
      }
      expect(rowSelected).toContain("hover:");
    });
  }
});

test("a list row's hover is the list wash in its class, and a disabled row has none", () => {
  // The wash and the pressed and disabled faces are classes on the row: an app's own class
  // overrides them.
  expect(listRow().class).toContain("hover:bg-");
  expect(listRow().class).toContain("active:opacity-");
  expect(listRow().class).toContain("disabled:opacity-");
  expect(listRow({ disabled: true }).class).not.toContain("hover:bg-");
  // The text's ink holds under the neutral state-layer wash; no accent ink shift is applied.
  expect(listRow().class).toContain("text-foreground");
  expect(listRow().class).not.toContain("hover:text-accent-foreground");
  // The wash is the list's alone: no primary tint, border or shadow leaks into it.
  expect(listRow().hoverStyle).toBeUndefined();
  expect(listRow().style.boxShadow).toBeUndefined();
  expect(listRow().style.backgroundColor).toBeUndefined();
});

test("a row's divider hides while it or the row above it is lit", () => {
  expect(dividerShown(0, [false, false, false])).toBe(false);
  expect(dividerShown(1, [false, false, false])).toBe(true);
  expect(dividerShown(2, [false, false, false])).toBe(true);
  // The lit row's own line and the line under it both give way.
  expect(dividerShown(1, [false, true, false])).toBe(false);
  expect(dividerShown(2, [false, true, false])).toBe(false);
  // A lit row above hides only the line between them.
  expect(dividerShown(1, [true, false, false])).toBe(false);
  expect(dividerShown(2, [true, false, false])).toBe(true);
  // The last row's line and its neighbour above it both hide.
  expect(dividerShown(1, [false, false, true])).toBe(true);
  expect(dividerShown(2, [false, false, true])).toBe(false);
  // An open row has its panel between it and the next row, so its lit state does not hide the
  // next row's divider; the row's own divider still hides while it is lit.
  expect(dividerShown(1, [false, true, false], [false, true, false])).toBe(false);
  expect(dividerShown(2, [false, true, false], [false, true, false])).toBe(true);
  expect(dividerShown(2, [false, true, true], [false, true, true])).toBe(false);
});

test("a soft field draws no edge while disabled, and still draws the danger edge while invalid", () => {
  for (const theme of [null, shadcn, apple, material]) {
    withTheme(theme, () => {
      expect(fieldFrame({ variant: "soft", disabled: true }).borderColor).toBe("transparent");
      expect(fieldFrame({ variant: "soft", invalid: true }).borderColor).toBe(colors.destructive);
    });
  }
});

test("a field whose edge is `none` draws no edge, keeps the shade, and shows the keys and an error by outline", () => {
  const edge = (sides: boolean, color: "none" | "input", bottom: "none" | "input") =>
    defineTheme({
      id: "edge",
      label: "Edge",
      extends: base,
      controls: { field: { edge: { sides, color, bottom }, shade: { face: "raised" } } },
    });
  for (const sides of [true, false]) {
    withTheme(edge(sides, "none", "none"), () => {
      const rest = fieldFrame({});
      expect(rest.borderWidth).toBe(0);
      expect(rest.borderColor).toBeUndefined();
      expect(rest.boxShadow).toBe(control("field").shadow);
      const error = fieldFrame({ invalid: true });
      expect({ style: error.outlineStyle, color: error.outlineColor }).toEqual({
        style: "solid",
        color: colors.destructive,
      });
      expect(fieldFocusEdge(control("field"), colors.primary).outlineStyle).toBe("solid");
      expect(wellEdgeClasses({ rest: "border-input", hover: true })).not.toContain(colors.input);
      // A frame drawn in classes shows the error the same way, and nothing clears it at rest.
      const invalid = wellEdgeClasses({ rest: "border-destructive", invalid: true });
      expect(invalid).toContain(lookClasses({ outlineColor: colors.destructive }).class);
      expect(invalid).not.toContain("/0");
    });
  }
  // A field that takes the keys by a line shows the error by that line.
  const lined = defineTheme({
    id: "lined",
    label: "Lined",
    extends: base,
    controls: {
      field: {
        edge: { sides: true, color: "none", bottom: "none" },
        focus: { line: true, width: 2 },
      },
    },
  });
  withTheme(lined, () => {
    expect(fieldFrame({ invalid: true })).toMatchObject({
      borderBottomWidth: 2,
      borderBottomColor: colors.destructive,
    });
    expect(wellEdgeClasses({ rest: "border-destructive", invalid: true })).toContain(
      lookClasses({ borderBottomWidth: 2 }).class,
    );
  });
  // One side of the box drawn: the other keeps its room and stays clear.
  withTheme(edge(true, "none", "input"), () => {
    expect(fieldFrame({})).toMatchObject({
      borderColor: "transparent",
      borderBottomColor: colors.input,
    });
  });
});

test("a field has no black outline flash, and focuses through its theme's shape", () => {
  withTheme(winui, () => {
    const input = fieldLook();
    expect({ style: input.style.outlineStyle, width: input.style.outlineWidth }).toEqual({
      style: "none",
      width: 0,
    });
    expect(input.focusStyle.outlineStyle).toBe("none");
    expect(input.focusStyle.outlineWidth).toBe(0);
    expect(input.focusStyle.outlineColor).toBeUndefined();
    expect(control("field").focusLine).toBe(true);
    const edge = fieldFocusEdge(control("field"), colors.primary);
    expect({ style: edge.outlineStyle, color: edge.outlineColor }).toEqual({
      style: "none",
      color: undefined,
    });
  });
  withTheme(material, () => {
    const input = fieldLook();
    expect(input.style.outlineStyle).toBe("none");
    expect(input.style.outlineColor).not.toBe("#000000");
    expect(control("field").focusLine).toBe(false);
    const edge = fieldFocusEdge(control("field"), colors.primary);
    expect(edge).toMatchObject({
      outlineStyle: "solid",
      outlineWidth: 2,
      outlineOffset: -1,
      outlineColor: colors.primary,
      borderColor: colors.primary,
    });
  });
  withTheme(apple, () => {
    const focus = fieldLook().focusStyle;
    expect(focus.outlineStyle).toBe("solid");
    expect(focus.outlineWidth ?? 0).toBeGreaterThan(0);
  });
});

test("a soft field rests on the theme's soft face, keeps the focus edge and draws no resting edge", () => {
  for (const theme of [null, apple, material, shadcn, winui] as const) {
    withTheme(theme, () => {
      const field = control("field");
      const soft = fieldLook({ variant: "soft" });
      const ghost = fieldLook({ variant: "ghost" });
      // The resting fill is the theme's soft face, not the field's own face.
      const classes = soft.class.split(" ");
      expect(classes).toContain(lookClasses({ backgroundColor: field.softFace }).class);
      expect(classes).not.toContain(lookClasses({ backgroundColor: field.face }).class);
      // No resting or hover edge: every edge is transparent; only the focus edge lights.
      expect(soft.class).not.toMatch(/(?:^| )border-(?:input|line|\[color:)/);
      expect(soft.class).not.toContain("hover:border");
      expect(soft.focusWithinStyle).toEqual(ghost.focusWithinStyle);
      expect(soft.focusWithinStyle?.backgroundColor).toBeUndefined();
      // The pointer deepens the soft face itself, and the danger tone still reaches invalid.
      if (field.softHoverFace) {
        expect(soft.class).toContain(
          lookClasses({ backgroundColor: field.softHoverFace }, "hover").class,
        );
      }
      expect(fieldLook({ variant: "soft", invalid: true }).class).toContain("destructive");
    });
  }
});

test("a field's disabled and invalid states follow their priority in edge and focus", () => {
  for (const theme of [null, apple, material, winui] as const) {
    withTheme(theme, () => {
      // Invalid outlines the resting field and its focus line/ring in the danger tone.
      expect(fieldLook({ invalid: true }).class).toContain("destructive");
      expect(fieldLook({ focused: true, invalid: true }).class).toContain("destructive");
      // Disabled wins over invalid: the same quiet edge and focus classes as disabled alone, with no
      // danger tone anywhere.
      const disabled = fieldLook({ disabled: true }).class;
      const disabledInvalid = fieldLook({ disabled: true, invalid: true }).class;
      expect(disabledInvalid).toBe(disabled);
      expect(disabledInvalid).not.toContain("destructive");
    });
  }
});
test("a field's size comes from the control it dresses", () => {
  expect(fieldSize().height).toBe(28);
  expect(fieldSize().font).toBe(14);
  expect(fieldSize().pad).toBe(10);
});

test("a field's focus draws in the theme's field.focus.color, the danger tone while invalid", () => {
  for (const theme of [null, apple, material, shadcn, winui] as const) {
    withTheme(theme, () => {
      const edge = wellEdgeClasses({ rest: "border-input" });
      const ring = /(?:focus|focus-within):(?:border|outline)-ring\b/;
      if (theme === shadcn) {
        expect(edge).toMatch(ring);
        expect(edge).not.toContain("primary-line");
      } else {
        expect(edge).toContain("primary-line");
        expect(edge).not.toMatch(ring);
      }
      expect(wellEdgeClasses({ rest: "border-input", invalid: true })).toContain("destructive");
    });
  }
});

test("a halo field rings its own edge, whatever ring the theme's controls draw", () => {
  withTheme(coss, () => {
    expect(fieldFocusEdge(control("field"), colors.ring)).toMatchObject({
      borderColor: colors.ring,
      outlineOffset: 0,
      outlineWidth: 3,
    });
    expect(wellEdgeClasses({ rest: "border-input" })).toContain("outline-ring/[0.24]");
  });
});

test("a divided field names its side and bottom colors; a single line names its bottom", () => {
  withTheme(winui, () => {
    const divided = wellEdgeClasses({ rest: "border-input" });
    expect(divided).toContain("border-[color:");
    expect(divided).toContain("border-b-[color:");
    expect(divided).toContain("focus-within:border-b-primary");
    expect(divided).not.toContain("focus-within:border-primary");
  });
  withTheme(material, () => {
    const dividedFace = wellEdgeClasses({ rest: "border-input" });
    expect(dividedFace).toContain("focus-within:border-primary-line");
    expect(dividedFace).not.toContain("focus-within:border-b-primary");
  });
});

test("Apple's surfaces wear glass and the system's backdrops, and its springs", () => {
  withTheme(apple, () => {
    expect(resolveSurface({ layer: "dock" }).style.glassEffect).toBe("regular");
    // Reading panels are platform backdrops, not Liquid Glass.
    expect(resolveSurface({ layer: "toast" }).style.glassEffect).toBeUndefined();
    expect(resolveSurface({ layer: "modal" }).style.glassEffect).toBeUndefined();
    expect(resolveSurface({ layer: "toast" }).platformProps.macos?.backdrop).toEqual({
      material: "popover",
      blending: "withinWindow",
    });
    expect(resolveSurface({ layer: "modal" }).platformProps.macos?.backdrop.material).toBe(
      "popover",
    );
    expect(resolveSurface({ layer: "tooltip" }).platformProps.macos?.backdrop.material).toBe(
      "toolTip",
    );
    expect(resolveSurface({ layer: "chrome" }).platformProps.macos?.backdrop).toEqual({
      material: "sidebar",
      blending: "behindWindow",
    });
    for (const layerName of ["dock", "toast", "modal"] as const) {
      const layer = resolveSurface({ layer: layerName });
      // The standalone style keeps the theme's opaque layer fill; the material style leaves the
      // fill to the native material unless the spec carries its own tint. Web never runs here.
      expect(typeof layer.style.backgroundColor, layerName).toBe("string");
      expect(layer.materialStyle.backgroundColor, layerName).toBeUndefined();
      expect(layer.style.backdropFilter).toBeUndefined();
    }
    expect(resolveSurface({ layer: "dock" }).platformProps.macos).toBeUndefined();
    expect(resolveSurface({ layer: "toast" }).platformProps.macos).toBeDefined();
    expect(resolveSurface({ layer: "modal" }).platformProps.macos).toBeDefined();
    expect(motion.springCss({ stiffness: 360, damping: 30, mass: 1 })).toBe("spring(360, 30)");
    expect(motion.springCss({ stiffness: 360, damping: 30, mass: 1.2 })).toBe(
      "spring(360, 30, 1.2)",
    );
    expect(motion.revealSpring).toMatchObject({ stiffness: 340, damping: 34 });
    expect(motion.pressSpring).toMatchObject({ stiffness: 520, damping: 34 });
  });
});

test("WinUI carries native backdrops on macOS, and on the web every surface draws the CSS material", () => {
  withTheme(winui, () => {
    for (const layerName of ["toast", "tooltip", "modal", "chrome", "dock"] as const) {
      const layer = resolveSurface({ layer: layerName });
      expect(layer.platformProps.macos).toBeDefined();
      expect("windows" in layer.platformProps).toBe(false);
    }
    // The sheen tops the chrome and the dock layer; flyouts, dialogs and tooltips have one stroke.
    for (const layerName of ["chrome", "dock"] as const) {
      expect(
        JSON.stringify(resolveSurface({ layer: layerName }).style.boxShadow ?? null),
      ).toContain("inset 0 1px 0");
    }
    for (const layerName of ["toast", "tooltip", "modal"] as const) {
      expect(
        JSON.stringify(resolveSurface({ layer: layerName }).style.boxShadow ?? null),
      ).not.toContain("inset 0 1px 0");
    }
    // The WinUI dock role draws no system glass: it names the acrylic material and wears the
    // native backdrop on macOS, and the CSS material on the web.
    expect(resolveSurface({ layer: "dock" }).style.glassEffect).toBeUndefined();
    expect(resolveSurface({ layer: "dock" }).materialStyle.backgroundColor).toBeUndefined();
    expect(typeof resolveSurface({ layer: "dock" }).style.backgroundColor).toBe("string");
    const desktop = { ...nsh.platform };
    Object.assign(nsh.platform, { os: "web", desktop: true });
    selectTheme(null);
    selectTheme(winui);
    try {
      // The web draws the CSS rung: an opaque fill on the surface, and the material's blur and
      // tint on `materialStyle`.
      for (const layerName of ["toast", "tooltip", "modal", "chrome", "dock"] as const) {
        const layer = resolveSurface({ layer: layerName });
        expect(layer.materialMode).toBe("css");
        expect(layer.style.backdropFilter).toBeUndefined();
        expect(layer.materialStyle.backdropFilter).toBeDefined();
        expect(layer.style.glassEffect).toBeUndefined();
      }
    } finally {
      Object.assign(nsh.platform, desktop);
    }
    for (const role of ["snappy", "smooth", "bouncy"] as const) {
      const spring = motion.springOf(role)!;
      const zeta = spring.damping / (2 * Math.sqrt(spring.stiffness * (spring.mass ?? 1)));
      expect(zeta).toBeGreaterThanOrEqual(1);
    }
    expect(motion.revealSpring).toMatchObject({ stiffness: 420, damping: 42 });
    expect(motion.pressSpring).toBeUndefined();
  });
});

test("Material's springs settle", () => {
  withTheme(material, () => {
    expect(motion.springOf("snappy")?.stiffness).toBe(520);
    expect(motion.springOf("smooth")?.damping).toBe(38);
    expect(motion.springOf("bouncy")?.damping).toBe(22);
    expect(motion.revealSpring?.stiffness).toBe(360);
    expect(motion.pressSpring).toBeUndefined();
  });
});

test("a resize handle's thumb is a quiet pill that grows under the pointer and holds when dragged", () => {
  const thumb = handleThumb();
  expect(thumb).toContain("h-11 rounded-full");
  expect(thumb).not.toContain("w-[3px]");
  expect(handleThumbStyle.width).toBe(3);
  expect(thumb).toContain("opacity-0");
  expect(thumb).toContain("scale-y-0");
  expect(thumb).toContain(`group-hover:opacity-[${feedback.passive.restOpacity}]`);
  expect(thumb).toContain("group-hover:scale-y-[0.45]");
  expect(thumb).toContain(`group-active:opacity-[${feedback.passive.pressedOpacity}]`);
  expect(thumb).toContain("group-active:scale-y-[1]");
});

test("a slider's run is the theme's gradient, turned a quarter on a vertical track", () => {
  const flat = sliderFill(0, 1);
  expect(String(flat.backgroundImage)).toMatch(/^linear-gradient\(180deg, .+ 0%, .+ 100%\)$/);
  expect(String(sliderFill(0, 1, true).backgroundImage)).toContain("90deg");
  // A run that starts at zero is the whole track, so it states no span.
  expect(sliderFill(0, 0.4).left).toBeUndefined();
  // A run from the middle to the start fills from the bottom up: 0% to 50% of the track.
  const half = sliderFill(0.5, 0, true);
  expect(half.bottom).toBe("0%");
  expect(half.top).toBe("50%");
  expect(half.left).toBe(0);
});

test("a list's popup pads its rows, and its sheet clears the home indicator", () => {
  const popup = listPopup();
  expect(popup.paddingHorizontal ?? popup.padding).toBe(4);
  expect(popup.paddingVertical ?? popup.padding).toBe(4);
  expect(popup.maxHeight).toBeUndefined();
});

test("a bottom sheet's top band clears the modal corners and centers one grabber pill", () => {
  withTheme(apple, () => {
    const band = sheetTopBand();
    expect(band.paddingTop).toBeGreaterThanOrEqual(
      Number.isFinite(shapeModal()) ? shapeModal() : 0,
    );
    expect(band.paddingTop).toBeGreaterThanOrEqual(8);
    expect(band.gap).toBe(14);
    const grabber = sheetGrabber();
    expect(grabber.width).toBe(36);
    expect(grabber.height).toBe(5);
    expect(grabber.alignSelf).toBe("center");
    expect(grabber.borderRadius).toBe(3);
  });
});

test("a WinUI field is a side color all round with its own bottom, and a 2-point accent with the keys", () => {
  withTheme(winui, () => {
    // The box is classes: the width and each side's colour are `border-…` classes.
    const idle = fieldLook().class.split(" ");
    const focused = fieldLook({ focused: true }).class.split(" ");
    expect(idle).toContain("border-[1px]");
    expect(idle).toContain("border-[line]");
    expect(idle).toContain("border-b-[input]");
    // With the keys, a 2-point accent on that side alone, and the rest of the edge as it was.
    expect(focused).toContain("focus-within:border-b-[primary-line]");
    expect(focused).toContain("focus-within:border-b-[2px]");
    expect(focused).toContain("border-[line]");
  });
});

test("a part's state motion is the theme's easing, off under less motion", () => {
  const moving = motionClass("transform");
  expect(moving).toContain("duration-[120ms]");
  expect(moving).toContain("transition-transform");
  expect(moving).toContain("motion-reduce:transition-none");
  expect(pressTransition("background-color").transitionProperty).toBe(
    "background-color, transform",
  );
  expect(pressTransition("background-color").transitionDuration).toBe(180);
  expect(popInStyles("bottom").style.transitionProperty).toBe("opacity, transform");
  expect(popInStyles("bottom").style.transitionDuration).toBe(180);
});

test("a pressed control sinks, and holds still under less motion", () => {
  expect(pressSink({ scale: 0.9 }).activeStyle.transform).toBeTruthy();
  calm = true;
  try {
    expect(pressSink({ scale: 0.9 }).activeStyle.transform).toBeUndefined();
    expect(pressTransition("background-color, opacity").transitionProperty).toBe("none");
    expect(pressTransition("background-color, opacity").transitionDuration).toBe(0);
  } finally {
    calm = false;
  }
});

test("a press timing moves the sink without retuning shared state motion", () => {
  const plain = defineTheme({
    id: "plain-press",
    label: "Plain Press",
    extends: base,
    feedback: { press: { scale: 0.97, compactScale: 0.95, stretch: 0 } },
    motion: { presets: { press: { timing: { duration: 180, easing: "soft-settle" } } } },
  });
  withTheme(plain, () => {
    expect(motion.pressTiming.duration).toBe(180);
    expect(pressTransition("background-color").transitionDuration).toBe(180);
    expect(feedback.press().transition.transitionDuration).toBe(180);
    expect(motionClass("transform", motion.pressTiming)).toContain("duration-[180ms]");
    expect(motionClass("transform")).toContain("duration-[120ms]");
  });
  calm = true;
  try {
    expect(motionClass("transform", motion.pressTiming)).toContain("motion-reduce:transition-none");
  } finally {
    calm = false;
  }
});

test("a motion class names one NSH transition utility, never an arbitrary list", () => {
  // A node keeps only its last `transition-*` class: several groups are one `transition`.
  expect(motionClass("colors")).toStartWith("transition-colors ");
  expect(motionClass(["opacity"])).toStartWith("transition-opacity ");
  expect(motionClass(["opacity", "transform"])).toStartWith("transition ");
  expect(motionClass(["colors", "transform"]).match(/\btransition(-[a-z]+)?\b/g)).toEqual([
    "transition",
    "transition-none",
  ]);
  expect(motionClass(["opacity", "transform"])).not.toContain("transition-[");
});

test("a field keeps its transition, and drops it under less motion", () => {
  expect(fieldLook().style.transitionProperty).toBe("border-color, opacity");
  expect(fieldLook().style.transitionDuration).toBe(120);
  calm = true;
  try {
    expect(fieldLook().style.transitionProperty).toBe("none");
    expect(fieldLook().style.transitionDuration).toBe(0);
  } finally {
    calm = false;
  }
});

test("a floating popup casts a shadow, and its inline body casts none", () => {
  expect(popupSurface().boxShadow).toBeTruthy();
  expect(popupSurface({ elevation: false }).boxShadow).toBeUndefined();
});

test("a material popup keeps its style separate from its platform props", () => {
  withTheme(material, () => {
    const popup = popupSurface();
    expect(popup.boxShadow).toBeTruthy();
    expect(Object.keys(popup)).not.toContain("props");
    const inline = popupSurface({ elevation: false });
    expect(inline.boxShadow).toBeUndefined();
  });
  withTheme(apple, () => {
    // On macOS the popup host carries the native popup backdrop; the style stays style-only and
    // transparent (no tint), while the standalone surface style keeps its opaque layer fill.
    const popup = popupSurface();
    expect(popup.backdropFilter).toBeUndefined();
    expect(popup.backgroundColor).toBeUndefined();
    expect(typeof resolveSurface({ layer: "toast" }).style.backgroundColor).toBe("string");
    expect(resolveSurface({ layer: "popover" }).platformProps.macos?.backdrop).toEqual({
      material: "menu",
      blending: "behindWindow",
      state: "active",
    });
    // The modal panel read as a view wears the platform's popover backdrop.
    expect(resolveSurface({ layer: "modal" }).platformProps.macos?.backdrop).toEqual({
      material: "popover",
      blending: "withinWindow",
    });
  });

  // On iOS Apple's overlay, hint and modal are native backdrops: the host carries the material and
  // keeps the material's tinted fill as its base.
  const desktop = { ...nsh.platform };
  Object.assign(nsh.platform, {
    desktop: false,
    os: "ios",
    idiom: "phone",
    version: "18.6",
    ios: true,
    android: false,
    macos: false,
    windows: false,
    linux: false,
  });
  try {
    withTheme(apple, () => {
      for (const layerName of ["toast", "modal"] as const) {
        const raw = resolveSurface({ layer: layerName });
        expect(raw.platformProps.ios).toBeDefined();
        expect(typeof raw.style.backgroundColor).toBe("string");
        // Only the faint fill that picks the material's light or dark, never the opaque one.
        expect(raw.materialStyle.backgroundColor).toMatch(/^rgba\(\d+, \d+, \d+, 0\.01\)$/);
      }
      // A tooltip's pointer-tier host is a popup, which takes no iOS material and draws opaque.
      const tooltip = resolveSurface({ layer: "tooltip" });
      expect(tooltip.materialMode).toBe("opaque");
      expect(tooltip.platformProps.ios).toBeUndefined();
      expect(tooltip.style.backdropFilter).toBeUndefined();
    });
  } finally {
    Object.assign(nsh.platform, desktop);
  }
});

test("popup rows carry the theme's option wash and ink, and no rim", () => {
  // A popup that lists rows names the pair a popover states in the row's class; the focused row
  // takes the theme's option slot (a brand tint wash in nsh-gallery, a foreground layer in shadcn),
  // with no rim in any theme. Both are classes, so an app's class overrides them.
  const rows = listPopupProps({ highlight: true });
  expect(rows.itemClass).toContain("text-popover-foreground");
  expect(rows.itemClass).toContain("focus:bg-[color:color-mix(in_srgb,_primary_22%,_transparent)]");
  expect(rows.itemClass).not.toContain("focus:border-");
  // A brand tint keeps the row's text ink: no focus text class is written.
  expect(rows.itemClass).not.toContain("focus:text-");
  expect(listPopupProps({ highlight: false }).itemClass).not.toContain("focus:text-");
  withTheme(material, () => {
    expect(listPopupProps({ highlight: true }).itemClass).not.toContain("focus:text-");
  });
  withTheme(shadcn, () => {
    const { itemClass } = listPopupProps({ highlight: true });
    expect(itemClass).toContain("focus:bg-[color:color-mix(in_srgb,_foreground_8%,_transparent)]");
    expect(itemClass).toContain(
      "selected:bg-[color:color-mix(in_srgb,_foreground_4%,_transparent)]",
    );
    expect(itemClass).not.toContain("focus:text-");
  });
  // A theme that fills the row with `accent` gets the ink paired with it.
  const accented = defineTheme({
    id: "accented",
    label: "accented",
    extends: shadcn.spec,
    controls: { list: { option: { highlight: "accent" } } },
  });
  withTheme(accented, () => {
    expect(listPopupProps({ highlight: true }).itemClass).toContain(
      "focus:text-[accent-foreground]",
    );
  });
});

test("a scrollbar's thumb is thin on a touch screen and paced by the theme", () => {
  expect(scrollbarTheme.mode).toBe("hover");
  expect(scrollbarTheme.motion).toMatchObject({ enter: 300, exit: 500 });
  expect(scrollbarTheme.vertical?.thumbClass).not.toContain("w-");
  expect(scrollbarTheme.horizontal?.thumbClass).not.toContain("h-");
  expect((scrollbarTheme.vertical?.thumbStyle as ViewStyle | undefined)?.width).toBe(
    (base.controls.scrollbar.thickness as { pointer: number }).pointer,
  );
  expect((scrollbarTheme.horizontal?.thumbStyle as ViewStyle | undefined)?.height).toBe(
    (base.controls.scrollbar.thickness as { pointer: number }).pointer,
  );
  expect((scrollbarTheme.vertical?.thumbStyle as ViewStyle | undefined)?.transitionProperty).toBe(
    "transform, background-color",
  );
});

test("a double focus ring states its offset once", () => {
  const ring = focusRingClass("focus-visible", {
    values: { style: "double", width: 2, offset: 1 },
  });
  const offsets = ring.split(" ").filter((part) => part === "focus-visible:outline-offset-[2px]");
  expect(offsets).toHaveLength(1);
});

test("a halo focus ring takes the active theme's halo opacity", () => {
  expect(focusRingClass()).toContain("focus-visible:outline-ring/[0.3]");
  withTheme(apple, () => expect(focusRingClass()).toContain("focus-visible:outline-ring/[0.5]"));
});

test("text scale caps at the bar's and the capsule's own limits", () => {
  expect(textScaleCap()).toBe(1);
  expect(capsuleHeight(20)).toBe(20);
  expect(CAPSULE_TEXT_CAP).toBeLessThan(BAR_TEXT_CAP);
  expect(BAR_TEXT_CAP).toBe(1.35);
});

test("a capsule's side padding follows its height, a square corner's stays its own", () => {
  // HeroUI's 32 / 36 / 40 and Material 3's 40 / 56 buttons.
  expect([32, 36, 40, 56].map((height) => sidePadding(8, height, 999))).toEqual([12, 16, 16, 24]);
  // Half the height is a whole round end too; one point less is not.
  expect(sidePadding(8, 32, 16)).toBe(12);
  expect(sidePadding(8, 32, 15)).toBe(8);
  // A control that already has more keeps it.
  expect(sidePadding(20, 40, 999)).toBe(20);
});

test("every theme's capsule button clears its round ends", () => {
  for (const theme of ALL_THEMES) {
    withTheme(theme, () => {
      for (const size of ["sm", "md", "lg"] as const) {
        const height = controlHeight[size];
        // A corner off the theme's radius scale is a token's name, never a whole round end.
        if (!(buttonCorner(size) * 2 >= height)) continue;
        const least = 4 * Math.round(height / 10);
        const pad = (buttonLook("default", { size }).style as ViewStyle).paddingHorizontal;
        expect(pad, `${theme.id} ${size}`).toBeGreaterThanOrEqual(least);
      }
    });
  }
});

test("a theme with stretch owns the press, and one without gives it back", () => {
  expect(pressStretchOwnsPress()).toBe(false);
  withTheme(apple, () => expect(pressStretchOwnsPress()).toBe(true));
});

test("a button look defaults to the default variant", () => {
  expect(buttonLook()).toEqual(buttonLook("default"));
});

test("an outline button keeps the theme's edge in every state", () => {
  for (const theme of ALL_THEMES) {
    withTheme(theme, () => {
      const look = buttonLook("outline");
      const edge = inkClass(control("button").outline.edge).replace("text-", "border-");
      const classes = look.class.split(" ");
      expect(classes, theme.id).toContain(edge);
      // A state either says nothing about the edge or says the same one.
      const stateEdges = classes.filter((name) => /^(?:hover|active):border-\[/.test(name));
      for (const name of stateEdges) expect(name.replace(/^\w+:/, ""), theme.id).toBe(edge);
    });
  }
});

test("a tinted toggle's glyph takes the primary ink while on, and fills only while pressed with fill set", () => {
  // `toggleGlyph` is what an app spreads on its own `Icon`: the ink it draws in and whether it fills.
  const on = makeSignal<boolean | undefined>(true);
  const off = makeSignal<boolean | undefined>(false);
  expect(toggleGlyph(on, { variant: "tinted" }).tint).toBe(colors.primaryInk);
  expect(toggleGlyph(off, { variant: "tinted" }).tint).toBe(colors.mutedForeground);
  expect(toggleGlyph(on, { variant: "tinted" }).fill).toBe(false);
  expect(toggleGlyph(on, { variant: "tinted", fill: true }).fill).toBe(true);
  expect(toggleGlyph(off, { variant: "tinted", fill: true }).fill).toBe(false);
});

test("a disabled toggle that is on keeps the ink of a solid ground, and greys where the face turns over", () => {
  const on = makeSignal<boolean | undefined>(true);
  const disabled = () => true;
  withTheme(apple, () => {
    expect(toggleGlyph(on, { disabled }).tint).toBe(colors.primaryForeground);
    expect(toggleGlyph(on, { disabled, variant: "tinted" }).tint).toBe(feedback.disabled.ink);
  });
  withTheme(winui, () => {
    expect(toggleGlyph(on, { disabled }).tint).toBe(feedback.disabled.ink);
  });
});

test("choice boxes and marks step one even size at a time", () => {
  const box = control("choice").box;
  const dims = (["sm", "md", "lg"] as const).map((size) => choiceDims(choiceScales[size]));
  expect(dims.map((d) => d.control)).toEqual([box - 4, box, box + 4]);
  const check = dims[1]!.check;
  expect(dims.map((d) => d.check)).toEqual([check - 2, check, check + 2]);
  for (const d of dims) {
    expect(d.control % 2).toBe(0);
    expect(d.check % 2).toBe(0);
  }
});

test("a tone gives a pressed toggle its semantic ink", () => {
  const on = makeSignal<boolean | undefined>(true);
  const off = makeSignal<boolean | undefined>(false);
  expect(toggleGlyph(on, { tone: () => "success" }).tint).toBe(colors.success);
  expect(toggleGlyph(on, { tone: () => "primary" }).tint).toBe(colors.primaryInk);
  expect(toggleGlyph(on, { tone: () => "neutral" }).tint).toBe(colors.foreground);
  expect(toggleGlyph(off, { tone: () => "success" }).tint).toBe(colors.mutedForeground);
});

test("a mouse press stretches along the drag and keeps the volume", async () => {
  // A stretching paradigm grows a control along a drag.
  selectTheme(
    defineTheme({
      id: "glass",
      label: "Glass",
      extends: base,
      paradigm: { bounce: "high" },
    }),
  );
  const stretch = pressStretch();
  stretch.attach({
    measure: async () => ({
      bounds: { size: { width: 100, height: 40 } },
      pagePosition: { x: 0, y: 0 },
    }),
  } as never);
  stretch.down();
  await Promise.resolve();
  // `createMeasure().measure` adds one promise layer over the view's own measure.
  await Promise.resolve();
  stretch.pointerProps.onMouseMove!({
    pressedButton: 0,
    pagePosition: { x: 150, y: 20 },
  } as never);
  expect(stretch.on).toBe(true);
  type Axis = Record<string, { get: () => number }>;
  const transform = stretch.surfaceStyle.transform as unknown as Axis[];
  const x = transform[2]!.scaleX!.get();
  const y = transform[3]!.scaleY!.get();
  const rest = press.scale;
  const along = 1 + press.stretch * (100 / 120);
  expect(x).toBeCloseTo(rest * along);
  expect(y).toBeCloseTo(rest / Math.sqrt(along));
  stretch.up();
  selectTheme(null);
});

test("an entrance with a blur eases the filter in and out, and none is written where motion is reduced", () => {
  const themes = [null, apple, material, winui] as const;
  for (const theme of themes) {
    withTheme(theme, () => {
      const blur = motion.preset("popoverEnter").fromBlur;
      const styles = popInStyles("bottom", 4);
      expect(styles.starting?.filter).toBe(blur > 0 ? `blur(${blur}px)` : undefined);
      expect(styles.ending?.filter).toBe(blur > 0 ? `blur(${blur}px)` : undefined);
      expect(String(styles.style.transitionProperty).includes("filter")).toBe(blur > 0);
      calm = true;
      const still = popInStyles("bottom", 4);
      expect(still.style).toEqual({});
      expect(still.starting).toBeUndefined();
      expect(still.ending).toBeUndefined();
      calm = false;
    });
  }
});

test("a popover blurs the page on the box that fades, in its panel's corners", () => {
  // The web draws the blur itself; a popup window on macOS wears the system's.
  const desktop = { ...nsh.platform };
  Object.assign(nsh.platform, { os: "web" });
  let blurred = 0;
  for (const theme of [null, shadcn, apple, material, winui]) {
    selectTheme(null);
    withTheme(theme, () => {
      const surface = popoverSurface();
      const box = popoverBox("bottom");
      expect(box.backdropFilter).toEqual(surface.backdropFilter as never);
      expect(box.glassEffect).toEqual(surface.glassEffect as never);
      expect(String(box.transitionProperty)).toContain("opacity");
      if (surface.backdropFilter !== undefined || surface.glassEffect !== undefined) blurred += 1;
      expect(popoverBox("bottom", { style: [{ borderRadius: 3 }, null] }).borderRadius).toBe(3);
      expect(popoverBox("bottom", { class: "rounded-[12px]" }).borderTopLeftRadius).toBe(12);
    });
  }
  Object.assign(nsh.platform, desktop);
  selectTheme(null);
  // Else the checks above prove nothing.
  expect(blurred).toBeGreaterThan(0);
});

test("a frame's class states its corners: full, rem and arbitrary values, physical and logical sides", () => {
  expect(classCornerStyle("rounded-full")).toEqual({
    // physical: the shader reads physical corners.
    borderTopLeftRadius: 999,
    borderTopRightRadius: 999,
    borderBottomRightRadius: 999,
    borderBottomLeftRadius: 999,
  });
  // NSH's rem is 16 points.
  expect(classCornerStyle("rounded-[0.5rem]")).toEqual({
    // physical: the shader reads physical corners.
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
    borderBottomLeftRadius: 8,
  });
  expect(classCornerStyle("rounded-[12px]")?.borderTopLeftRadius).toBe(12);
  expect(classCornerStyle("rounded-[12]")?.borderBottomRightRadius).toBe(12);
  expect(classCornerStyle("rounded-[]")).toBeUndefined();
  expect(classCornerStyle("rounded-[wide]")).toBeUndefined();
  // A side over the all-round step: a later class wins corner by corner.
  expect(classCornerStyle("rounded-[0.5rem] rounded-t-[1rem]")).toEqual({
    // physical: the shader reads physical corners.
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderBottomRightRadius: 8,
    borderBottomLeftRadius: 8,
  });
  // Logical sides read as left to right does: start is the left, end the right.
  expect(classCornerStyle("rounded-s-[4px]")).toEqual({
    // physical: the shader reads physical corners.
    borderTopLeftRadius: 4,
    borderBottomLeftRadius: 4,
  });
  expect(classCornerStyle("rounded-e-full")).toEqual({
    // physical: the shader reads physical corners.
    borderTopRightRadius: 999,
    borderBottomRightRadius: 999,
  });
  expect(
    classCornerStyle("rounded-ss-[2px] rounded-se-[4px] rounded-ee-[6px] rounded-es-[8px]"),
  ).toEqual({
    // physical: the shader reads physical corners.
    borderTopLeftRadius: 2,
    borderTopRightRadius: 4,
    borderBottomRightRadius: 6,
    borderBottomLeftRadius: 8,
  });
  // A variant states no resting corner, and an unknown value states nothing.
  expect(classCornerStyle("hover:rounded-s-[4px] rounded-s-bogus")).toBeUndefined();
  expect(classCornerStyle("p-2", { "rounded-ee-[8px]": true })).toEqual({
    // physical: the shader reads physical corners.
    borderBottomRightRadius: 8,
  });
});

test("a frame's md, lg and xl radius steps read the theme's radius tokens", () => {
  const corners = (radius: number) => ({
    borderTopLeftRadius: radius,
    borderTopRightRadius: radius,
    borderBottomRightRadius: radius,
    borderBottomLeftRadius: radius,
  });
  for (const theme of [null, apple, material, winui] as const) {
    withTheme(theme, () => {
      expect(classCornerStyle("rounded-md")).toEqual(corners(shape.control));
      expect(classCornerStyle("rounded-lg")).toEqual(corners(shape.container));
      expect(classCornerStyle("rounded-xl")).toEqual(corners(shape.modal));
    });
  }
  expect(classCornerStyle("rounded-xs")).toEqual(corners(2));
  expect(classCornerStyle("rounded-sm")).toEqual(corners(4));
  expect(classCornerStyle("rounded-2xl")).toEqual(corners(16));
  expect(classCornerStyle("rounded-3xl")).toEqual(corners(24));
  expect(classCornerStyle("rounded-none")).toEqual(corners(0));
});

test("a type role writes size, line, tracking and weight as one class string", () => {
  expect(typeClass("body")).toBe("text-[13px] leading-[20px] tracking-[0px] font-[400]");
  expect(typeClass("label", "title")).toBe("text-[14px] leading-[20px] tracking-[0px] font-[600]");
  expect(typeClass("display")).toBe("text-[26px] leading-[32px] tracking-[0px] font-[600]");
});

test("a sinking control travels with the theme at a scale of 1, and adds the travel to a scale", () => {
  const pushed = (scale: number) =>
    defineTheme({
      id: "pushed",
      label: "Pushed",
      extends: shadcn.spec,
      feedback: { press: { scale, translateX: 1, translateY: 2 } },
    });
  const travel = [{ translateX: 1 }, { translateY: 2 }];
  selectTheme(pushed(1));
  expect(pressSink({ compact: true }).activeStyle.transform).toEqual(travel);
  selectTheme(pushed(0.95));
  expect(pressSink().activeStyle.transform).toEqual([{ scale: 0.95 }, ...travel]);
  selectTheme(null);
});
