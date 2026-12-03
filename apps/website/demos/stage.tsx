// The demo adapter the official examples are written against (stage, inspector, split, panel,
// log, segmented, desktop, wide).
// Derived from NSH examples/nsh-gallery-ui (Apache-2.0, © Longbridge); modified. See NOTICE.

import {
  alpha as tint,
  colors,
  control,
  rounded,
  shape,
  stroke,
  surface,
  surfaceBorderWidth,
  surfaceShadow,
  terminal,
} from "@shadcn-nsh/theme";
import type { JSX as __JSX, ViewStyle } from "nsh";
import { Text as __Text, View as __View } from "nsh";
import { platform as __platform, token, windowSize as __windowSize } from "nsh";

import { fieldCorners, fieldEdgeWidths, fieldRestEdge } from "@/packages/ui/lib/field-edge";
import { itemSpacing } from "@/packages/ui/lib/popup";
import { controlSize, narrowWindow } from "@/packages/ui/lib/sizes";
import { sectionSurface } from "@/packages/ui/lib/surface";
import { Tabs as TabsRoot, TabsList, TabsTrigger } from "@/packages/ui/tabs";
import { Toggle } from "@/packages/ui/toggle";

// A view this file makes is made once: it holds its children as a value, not behind a `children`
// getter. A getter is read again whenever the view is (a window resized re-reads the styles), and
// what it returns is a new view — the engine builds that one, and everything under it, again. The
// sidebar page's first frame was 4.4 s for that reason: four views above the column re-made the
// whole subject on every size the window reported. A slot the app fills (`props.children`,
// `props.inspector`, a panel's children) keeps its getter, which is how what the app hands over
// stays live; the views around it are the ones made once.

/** A pointer and a keyboard: desktop density and copy ("Click", "Tab to it
 * and press Space"); touch density and copy ("Tap") otherwise. */
export const desktop = __platform.desktop;

/** A window wide enough for the desktop layout (the site's Desktop frame is
 * the documentation column's width, about 720 points). */
export const wide = () => __windowSize().width >= 700;

/** Wide enough to put a `Split`'s inspector beside its stage rather than
 * under it: in the site's Desktop frame the subject keeps the whole width. */
const sideBySide = () => __windowSize().width >= 900;

/**
 * A well inside a section (a preview, a panel of state): the inset color a hair below the card,
 * its hairline and inner shade, the theme's `control` corners, and the edge `well.edge` draws.
 */
export function insetSurface(): ViewStyle {
  const edge = control("well").edge ?? undefined;
  const inset = surface("inset");
  return {
    backgroundColor: inset.style.backgroundColor,
    borderWidth: surfaceBorderWidth(edge),
    borderColor: edge,
    ...rounded(shape.control),
    boxShadow: inset.style.boxShadow,
  };
}

/** Options of `plainRow`. */
interface PlainRowOptions {
  /** The first row of its list: no hairline above it. */
  first?: boolean;
  /** A row of values (`controlSize.line` high, no padding) rather than a control's. */
  dense?: boolean;
  /** Its control is as wide as it can be (a combobox): in a narrow window the control goes
   * under its label, across the row. */
  wide?: boolean;
}

/**
 * A row of a list that takes no presses (a section's values, a row holding a field): its items on
 * one line, centered, a hairline above all but the first (none in the terminal). A `wide` control
 * goes under its label in a narrow window.
 */
export function plainRow(o?: PlainRowOptions): ViewStyle {
  const stacked = !!o?.wide && narrowWindow();
  return {
    minHeight: o?.dense ? controlSize.line : controlSize.row,
    flexDirection: stacked ? "column" : "row",
    alignItems: stacked ? "stretch" : "center",
    gap: stacked ? 8 : controlSize.gap,
    paddingVertical: o?.dense ? 0 : controlSize.padding,
    borderTopWidth: o?.first || terminal ? 0 : 1,
    borderTopColor: colors.line,
  };
}

/** A list's footer under a hairline (`footerStyle`), and its text. */
export const listboxFooter = {
  get style(): ViewStyle {
    return {
      marginTop: 6,
      paddingTop: 6,
      paddingHorizontal: itemSpacing.pad,
      borderTopWidth: stroke.hairline,
      borderColor: colors.border,
    };
  },
  get text() {
    // No type role has this size: a list's note is 12 in both tiers.
    return { fontSize: 12, color: colors.mutedForeground };
  },
};

/**
 * The search well at the top of a list (spread it on a searchable `Select`): the field color in a
 * recess, 32 high with a pointer, 40 on a touch screen, 6 points above the rows; the text and a
 * muted placeholder as token classes, so they follow the theme.
 */
export function listboxSearch() {
  return {
    searchClass: `${desktop ? "text-sm" : "text-base"} text-foreground placeholder:text-muted-foreground`,
    get searchStyle(): ViewStyle {
      // The field's own well: its fill, its edge (the theme decides how many sides it draws and in
      // which colour) and its corners, so a list's search reads as the field it is.
      const field = control("field");
      return {
        height: desktop ? 32 : 40,
        paddingHorizontal: itemSpacing.pad,
        marginBottom: 6,
        backgroundColor: field.ground,
        ...fieldEdgeWidths(field),
        ...fieldRestEdge(field, surfaceShadow("inset")),
        ...fieldCorners(field),
      };
    },
  };
}

/** The subject in a wide window: a quiet bordered stage (the theme's card
 * corners, a whisper of the text color) that takes the room and centers its
 * content, at most `width` across (440). */
export function Stage(props: { children?: __JSX.Element; width?: number; gap?: number }) {
  const content = __View({
    get style() {
      return { width: "100%" as const, maxWidth: props.width ?? 440, gap: props.gap ?? 14 };
    },
    get children() {
      return props.children;
    },
  });
  return __View({
    get style() {
      return {
        flex: 1,
        minWidth: 0,
        borderRadius: shape.container,
        borderWidth: 1,
        borderColor: ui().line,
        backgroundColor: tint(ui().text, 0.02),
        padding: 24,
        alignItems: "center" as const,
        justifyContent: "center" as const,
      };
    },
    children: content,
  });
}

/** The column beside a stage: the subject's state, its event log and the
 * options that tune it. */
export function Inspector(props: { children?: __JSX.Element }) {
  return __View({
    style: { width: 300, gap: 12 },
    get children() {
      return props.children;
    },
  });
}

/** The subject and its inspector: a stage beside an inspector column in a
 * wide window, one column `gap` apart otherwise (`grow`: the column fills
 * the page's height). A window crossing the width changes only the styles:
 * the subject and the inspector stay the same views, so they keep their
 * state (a component's own, and what the app heard from it). */
export function Split(props: {
  children?: __JSX.Element;
  inspector?: __JSX.Element;
  gap?: number;
  width?: number;
  grow?: boolean;
}) {
  const gap = () => props.gap ?? 14;
  // Stacked, the subject keeps its own height and the inspector takes what
  // is left of a growing column, as when they were the column's own items.
  const narrow = () => ({ gap: gap() });
  const subject = __View({
    get style() {
      return sideBySide()
        ? { width: "100%" as const, maxWidth: props.width ?? 440, gap: gap() }
        : narrow();
    },
    get children() {
      return props.children;
    },
  });
  const stage = __View({
    get style() {
      return sideBySide()
        ? {
            flex: 1,
            minWidth: 0,
            borderRadius: shape.container,
            borderWidth: 1,
            borderColor: ui().line,
            backgroundColor: tint(ui().text, 0.02),
            padding: 24,
            alignItems: "center" as const,
            justifyContent: "center" as const,
          }
        : narrow();
    },
    children: subject,
  });
  const inspector = __View({
    get style() {
      return sideBySide()
        ? { width: 300, gap: 12 }
        : { flex: props.grow ? 1 : undefined, gap: gap() };
    },
    get children() {
      return props.inspector;
    },
  });
  return __View({
    get style() {
      return sideBySide()
        ? { flex: 1, flexDirection: "row" as const, gap: 16 }
        : { flex: props.grow ? 1 : undefined, gap: gap() };
    },
    children: [stage, inspector],
  });
}

/** A recessed panel of state under a small title, a well
 * (`insetSurface`) in the page (`grow`: it takes the column's free height). */
export function Panel(props: {
  title: string;
  children?: __JSX.Element;
  minHeight?: number;
  grow?: boolean;
}) {
  const title = __Text({
    get style() {
      return { fontSize: 12, color: ui().muted };
    },
    get children() {
      return props.title;
    },
  });
  return __View({
    get style() {
      return {
        ...insetSurface(),
        padding: 12,
        gap: 4,
        minHeight: props.minHeight,
        flex: props.grow ? 1 : undefined,
      };
    },
    get children() {
      return [title, props.children];
    },
  });
}

/** An event log, newest first: the newest line in the text color, older
 * ones faint. Beside a stage it takes the inspector's free height. */
export function Log(props: { title: string; lines: string[]; minHeight?: number; grow?: boolean }) {
  return Panel({
    get title() {
      return props.title;
    },
    get minHeight() {
      return props.minHeight;
    },
    get grow() {
      return props.grow ?? sideBySide();
    },
    get children() {
      return (
        <Each of={props.lines} key="index">
          {(line, i) =>
            __Text({
              get style() {
                return { fontSize: 12, color: i() === 0 ? ui().text : ui().faint };
              },
              get children() {
                return line();
              },
            })
          }
        </Each>
      );
    },
  });
}

/** A labelled demo option row using the shared segmented control. */
export function Segmented<T extends string | number>(props: {
  label?: string;
  options: readonly T[];
  value: T;
  size?: "sm" | "default";
  onChange: (value: T) => void;
}) {
  return __View({
    style: { gap: 6 },
    get children() {
      return [
        props.label
          ? __Text({ style: { fontSize: 12, color: ui().muted }, children: props.label })
          : null,
        GallerySegmented({
          get options() {
            return props.options.map((value) => ({ value: String(value), label: String(value) }));
          },
          get value() {
            return String(props.value);
          },
          onChange: (value) =>
            props.onChange(props.options.find((option) => String(option) === value)!),
          size: props.size ?? (desktop ? "sm" : "default"),
        }),
      ];
    },
  });
}

/**
 * A `Button`'s style in a demo, as upstream's demo `button()` gives it (`demo.ts:76-91`): with a
 * pointer it is as wide as its label and sits at the start of its column
 * (`alignSelf: "flex-start"`), which a column would otherwise stretch; a touch screen's column
 * stretches it whole, which a finger wants. More style goes on top.
 */
export const buttonStyle = (style?: ViewStyle): ViewStyle => ({
  ...(desktop ? { alignSelf: "flex-start" as const } : {}),
  ...style,
});

// `Log` (in the region above, `demo.ts:242`) takes `grow` from `sideBySide()`: beside a stage it
// fills the inspector's free height. A page-level log uses it as it is (the toast demo's): narrow,
// it stops at its lines; wide, it grows with the page. `grow={false}` keeps it at its lines
// everywhere.

/**
 * The gallery's palette under the names its demos read (`ui()` in
 * `references/nsh/examples/nsh-gallery-ui/palette.ts`), in this library's theme roles, read
 * where they are drawn: `card` is a section's flat surface (`sectionSurface`), `inset` a well,
 * `raised` the raised surface, `primary` the main action's. A demo's own chrome reads them; the
 * library's look never does.
 */
export const ui = () => ({
  page: colors.background,
  text: colors.foreground,
  muted: colors.mutedForeground,
  faint: colors.faint,
  border: colors.border,
  line: colors.line,
  accent: colors.brand,
  onAccent: colors.primaryForeground,
  onPrimary: colors.primaryForeground,
  up: colors.success,
  down: colors.destructive,
  info: colors.info,
  warn: colors.warning,
  danger: colors.destructive,
  // The ink of content drawn over a photograph, a caption or a chart's tile: `on-media`, the one
  // text role the theme keeps out of the appearance (a carousel's caption, a chart's label).
  onMedia: colors.onMedia,
  card: { ...sectionSurface(), backgroundColor: colors.card },
  row: { ...sectionSurface(), backgroundColor: colors.card },
  // Upstream's `ui().inset` is a well's colors, not a well: no corners, so a demo that has its
  // own (a row, a picture frame) keeps them (`insetSurface()` is a well with its corners).
  inset: { borderWidth: 1, ...surface("inset").style },
  raised: { borderWidth: 1, ...surface("raised").style },
  primary: { borderWidth: 1, ...surface("accent").style },
  accentFill: { borderWidth: 1, ...surface("accent").style },
});

/**
 * A `Segmented` that wraps: for an option set too long for one track (the seven tones), a chip
 * per option in a wrapped row, the chosen one in the toggle's on fill. Same props as `Segmented`.
 */
export function Chips<T extends string | number>(props: {
  label?: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
}) {
  return __View({
    style: { gap: 6 },
    get children() {
      return [
        props.label
          ? __Text({ style: { fontSize: 12, color: ui().muted }, children: props.label })
          : null,
        __View({
          style: { flexDirection: "row" as const, flexWrap: "wrap" as const, gap: 6 },
          get children() {
            return (
              <Each of={props.options}>
                {(option) => (
                  <Toggle
                    size="sm"
                    text
                    pressed={props.value === option()}
                    onChange={() => props.onChange(option())}
                  >
                    {String(option())}
                  </Toggle>
                )}
              </Each>
            );
          },
        }),
      ];
    },
  });
}

/**
 * The gallery's `Segmented` (one object of options and a value) over this library's parts:
 * `Tabs` holds the value, `TabsList` is the track, `TabsTrigger` each option.
 */
function GallerySegmented(props: {
  options: readonly { value: string; label: string; count?: number }[];
  value: string;
  onChange: (value: string) => void;
  size?: "sm" | "default";
  fill?: boolean;
}) {
  return (
    <TabsRoot value={props.value} onChange={({ value }) => props.onChange(value)}>
      <TabsList size={props.size} fill={props.fill}>
        <Each of={props.options} key={(option) => option.value}>
          {(option) => (
            <TabsTrigger value={option().value} count={option().count}>
              {option().label}
            </TabsTrigger>
          )}
        </Each>
      </TabsList>
    </TabsRoot>
  );
}
