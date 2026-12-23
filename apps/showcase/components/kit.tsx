// The showcase demos' shared pieces (not shipped anywhere): the page a demo draws in, a card of
// its sections, a wrap row, and the timers a scene waits on. Every demo file (`routes/<group>/<scene>.tsx`)
// draws through this, so the scenes differ only in what they show. Colors come from the theme only
// — `colors` of the theme — and follow the palette and appearance the app has chosen.

import type { JSX, ViewStyle } from "nsh";
import { cleanup, platform, Scroll, Text, View } from "nsh";

import { controlSize, density, narrowWindow } from "@/lib/ui/sizes";
import { cardSurface } from "@/lib/ui/surface-look";
import {
  colors,
  control,
  font,
  rounded,
  shape,
  surfaceBorderWidth,
  terminal,
  resolveSurface,
} from "@/lib/ui/theme";

/** Waits `ms`, cancelled with the component that started it. Shared by the scenes that stage a
 * delay, so one helper stays in one place. */
export function timers() {
  const pending = new Set<ReturnType<typeof setTimeout>>();
  cleanup(() => pending.forEach(clearTimeout));
  return (ms: number, then: () => void) => {
    const t = setTimeout(() => {
      pending.delete(t);
      then();
    }, ms);
    pending.add(t);
  };
}

/**
 * A well inside a section (a preview, a panel of state): the inset color a hair below the card,
 * its hairline and inner shade, the theme's `control` corners, and the edge `well.edge` draws.
 */
export function insetSurface(): ViewStyle {
  const edge = control("well").edge ?? undefined;
  const inset = resolveSurface({ role: "inset" });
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

/** How wide a demo's page grows: a 1440 pt window's whole pane, so a laptop's is filled, a wider
 * display's centered. */
export const PAGE_WIDTH = 1200;

/** The page a demo draws in: the app's background, padding, a title and the demo's body, as wide as
 * the pane up to `PAGE_WIDTH` and centered past it. It scrolls when the body is taller than the
 * window. */
export function DemoPage(props: {
  title: string;
  children: JSX.Element;
  /** A quieter line under the body (the last event, read live when it is a function). */
  note?: string | (() => string);
}) {
  return (
    <Scroll
      testID="page"
      keyboardShouldPersistTaps="handled"
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      <View
        style={{
          flexGrow: 1,
          padding: 20,
          gap: density.gap + 4,
          maxWidth: PAGE_WIDTH,
          width: "100%",
          alignSelf: "center",
        }}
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

/** A card the demo's sections sit on: `cardSurface` with a title and a quieter subtitle. */
export function DemoCard(props: {
  title: string;
  subtitle?: string;
  children: JSX.Element;
  style?: ViewStyle;
  testID?: string;
}) {
  return (
    <View
      testID={props.testID}
      style={[cardSurface({ padded: true }), { gap: density.gap + 4 }, props.style ?? null]}
    >
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 15, fontWeight: "600", color: colors.foreground }}>
          {props.title}
        </Text>
        <If when={props.subtitle}>
          <Text style={{ fontSize: 13, color: colors.mutedForeground }}>{props.subtitle}</Text>
        </If>
      </View>
      {props.children}
    </View>
  );
}

/** A row of small controls that wraps when it does not fit (`axis="block"` for a column). */
export function DemoRow(props: { axis?: "inline" | "block"; children: JSX.Element }) {
  return (
    <View
      style={
        props.axis === "block"
          ? { flexDirection: "column", gap: 10, alignItems: "flex-start" }
          : { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 10 }
      }
    >
      {props.children}
    </View>
  );
}

/** A small title over a row of controls (`axis="block"` for a column). */
export function DemoSection(props: {
  title: string;
  axis?: "inline" | "block";
  children: JSX.Element;
}) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ fontSize: 12, fontWeight: "500", color: colors.mutedForeground }}>
        {props.title}
      </Text>
      <DemoRow axis={props.axis}>{props.children}</DemoRow>
    </View>
  );
}

/** A caption over a cluster of controls. */
/**
 * A row's label, with a quieter line under it when there is one (`strong`: the row that leads
 * others); `column` keeps the label's column on a desktop (default) or a switch screen, none on a
 * row that takes the whole width.
 */
export function RowLabel(props: {
  label: string;
  detail?: string;
  strong?: boolean;
  column?: "desktop" | "terminal" | "none";
}) {
  const minWidth =
    props.column === "none"
      ? undefined
      : props.column === "terminal"
        ? terminal
          ? undefined
          : 96
        : platform.desktop
          ? 96
          : undefined;
  return (
    <View style={{ flex: 1, minWidth, gap: 2 }}>
      <Text
        style={{
          flexShrink: 0,
          fontSize: controlSize.label,
          fontWeight: props.strong ? font.weight("title") : font.weight("body"),
          color: colors.foreground,
        }}
      >
        {props.label}
      </Text>
      {props.detail ? (
        <Text
          style={{ flexShrink: 1, fontSize: controlSize.detail, color: colors.mutedForeground }}
        >
          {props.detail}
        </Text>
      ) : null}
    </View>
  );
}

/** A row's label beside its control, a hairline between the rows. */
export function LabeledRow(props: {
  label: string;
  detail: string;
  first?: boolean;
  children: JSX.Element;
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingVertical: 10,
        borderTopWidth: props.first ? 0 : 1,
        borderColor: colors.line,
      }}
    >
      <RowLabel label={props.label} detail={props.detail} column="none" />
      {props.children}
    </View>
  );
}

export function Caption(props: { children: string }) {
  return <Text style={{ fontSize: 12, color: colors.mutedForeground }}>{props.children}</Text>;
}
