// Shared chrome for the demos (not shipped in the registry): the page shell, a
// section card (`sectionSurface`), and a titled row of controls.
// The palette goes on as the page starts, before its frame is shown (every page reaches the kit):
// the first frame the visitor can see is already the theme the docs site chose.
import "./apply-palette";
import "./language";
import { colors, font, terminal, TERMINAL_COLUMN, TERMINAL_GAP } from "@shadcn-nsh/theme";
import type { JSX, ViewStyle } from "nsh";
import { platform, Scroll, Text, View } from "nsh";

import { controlSize, density, sectionSurface } from "./look";
import { desktop, ui, wide } from "./stage";

/** A label over its control, a quieter line under the label. */
export function Field(props: { label: string; detail: string; children: JSX.Element }) {
  return (
    <View style={{ gap: 8 }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 13, fontWeight: "500", color: ui().text }}>{props.label}</Text>
        <Text style={{ fontSize: 12, color: ui().muted }}>{props.detail}</Text>
      </View>
      {props.children}
    </View>
  );
}

/** The box a context menu opens from: a dashed target, the current pin state and the pointer hint. */
export function ContextMenuTarget(props: { pinned: boolean }) {
  return (
    <View
      style={{
        height: wide() ? 220 : 150,
        borderRadius: 14,
        borderWidth: 2,
        borderStyle: "dashed",
        borderColor: ui().muted,
        alignItems: "center",
        justifyContent: "center",
        gap: 4,
      }}
    >
      <Text style={{ fontSize: 15, fontWeight: "600", color: ui().text }}>
        {props.pinned ? "ContextMenu · pinned" : "ContextMenu"}
      </Text>
      <Text style={{ fontSize: 13, color: ui().muted }}>
        {desktop ? "Right click here" : "Hold a finger here"}
      </Text>
    </View>
  );
}

/**
 * The page: background, padding, a title, then the demo's body. It scrolls when the body is
 * taller than the window (a phone's 844 points, a desktop window's 900): the demo ends at its
 * content, the way the packaged page's frame does (`demo-client.ts` measures it), rather than
 * being cut off.
 */
export function DemoPage(props: {
  title: string;
  children: JSX.Element;
  /**
   * The widest the page gets, centered: a document's 680 points, as the website centers the
   * text view. Unset, the page takes the whole window.
   */
  width?: number;
  /** Quieter line under the body (press counts, last open reason). */
  note?: string | (() => string);
}) {
  return (
    <Scroll
      style={{ flex: 1, backgroundColor: colors.background }}
      contentStyle={{ flexGrow: 1, padding: 20, gap: density.gap + 2 }}
    >
      {/* `flex: 1`: a page at least as tall as the window, so a section that takes the room left
          (`flex: 1`, the tooltip's tools on a phone) has room to take. */}
      <View
        style={
          props.width === undefined
            ? { flex: 1, gap: density.gap + 2 }
            : {
                flex: 1,
                width: "100%",
                maxWidth: props.width,
                alignSelf: "center",
                gap: density.gap + 2,
              }
        }
      >
        <Text style={{ fontSize: 22, fontWeight: "700", color: colors.foreground }}>
          {props.title}
        </Text>
        {props.children}
        <If when={props.note}>
          <Text style={{ fontSize: 13, color: colors.mutedForeground }}>
            {typeof props.note === "function" ? props.note() : props.note}
          </Text>
        </If>
      </View>
    </Scroll>
  );
}

/** A card of `sectionSurface({ padded })`: the flat surface demos sit their controls on. */
export function DemoCard(props: {
  children: JSX.Element;
  /** Default true: padding so `listRow` hover fills can bleed into it. */
  padded?: boolean;
  style?: ViewStyle;
}) {
  return (
    <View
      style={[
        sectionSurface({ padded: props.padded ?? true }),
        { gap: density.gap + 4 },
        props.style ?? null,
      ]}
    >
      {props.children}
    </View>
  );
}

/**
 * A titled cluster of controls. `axis="inline"` (the default) is a wrapping row, for controls
 * that take their own width (buttons, badges, switches). `axis="block"` is a column whose items
 * stretch to the card's content width: for controls that fill the line (an accordion, a
 * collapsible, a table, a slider on its own row), which a row would shrink to their content width.
 */
export function DemoSection(props: {
  title: string;
  axis?: "inline" | "block";
  children: JSX.Element;
}) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ fontSize: density.note, color: colors.mutedForeground }}>{props.title}</Text>
      <View
        style={
          props.axis === "block"
            ? { flexDirection: "column", alignItems: "stretch", gap: 8 }
            : { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 }
        }
      >
        {props.children}
      </View>
    </View>
  );
}

/** The terminal's labels' column, so the details after them line up. */
const LABEL_WIDTH = 16 * TERMINAL_COLUMN;

/** The least a label keeps, with a pointer, beside a wide control. */
const LABEL_MIN = 96;

/** The least a terminal's detail keeps beside its label: narrower, it wraps under it. */
const DETAIL_WIDTH = 24 * TERMINAL_COLUMN;

/**
 * A row's label and a quieter line under it (after it in the terminal): `controlSize.label` in the
 * text color, regular weight (`strong`: the theme's title weight, for a row that leads others),
 * the detail muted, wrapping rather than cut short beside a control.
 */
export function RowLabel(props: { label: string; detail?: string; strong?: boolean }) {
  return (
    // A terminal's gap is in the label's column: a row's gaps give first when its detail wraps,
    // which would move the details off their column.
    <View
      style={
        terminal
          ? { flex: 1, flexDirection: "row", flexWrap: "wrap" }
          : { flex: 1, minWidth: platform.desktop ? LABEL_MIN : undefined, gap: 2 }
      }
    >
      <Text
        style={{
          minWidth: terminal ? LABEL_WIDTH + TERMINAL_GAP : undefined,
          paddingEnd: terminal ? TERMINAL_GAP : undefined,
          flexShrink: 0,
          fontSize: controlSize.label,
          fontWeight: props.strong ? font.weight("title") : font.weight("body"),
          color: colors.foreground,
        }}
      >
        {props.label}
      </Text>
      <If when={props.detail}>
        <Text
          style={{
            flexShrink: 1,
            ...(terminal ? { flexGrow: 1, flexBasis: DETAIL_WIDTH } : {}),
            fontSize: controlSize.detail,
            color: colors.mutedForeground,
          }}
        >
          {props.detail}
        </Text>
      </If>
    </View>
  );
}
