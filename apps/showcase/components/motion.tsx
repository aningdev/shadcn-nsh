// Shared pieces of the Motion demos (this batch's files alone). The gallery's section, chip row,
// legend, icon tile and entrance are not components of this library: `Card` is the section's
// surface, and the rest are drawn here. Colors come from the theme only.

import type { JSX, ViewStyle } from "nsh";
import { createAnimatedValue, platform, Scroll, Text, View } from "nsh";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Toggle, ToggleGroup } from "@/components/ui/toggle";
import { density } from "@/lib/ui/sizes";
import {
  alpha,
  colors,
  control,
  isDark,
  motion,
  terminal,
  TERMINAL_GAP,
  shape,
  font,
  resolveSurface,
} from "@/lib/ui/theme";

/** The device's input: `touch` on phones and tablets, `pointer` on desktops. */
export const hint = (touch: string, pointerText: string) =>
  platform.desktop ? pointerText : touch;

/** A pointer (desktops) rather than a finger. The platform does not change while a demo shows. */
export const pointer = platform.desktop;

/** The five tones a demo's dots and tiles cycle through. Call it where the color is drawn. */
export const tones = () =>
  [colors.primary, colors.info, colors.warning, colors.destructive, colors.success] as const;

/**
 * Ink on a saturated tone fill, when the tone is not known beforehand (a demo's dots cycle the
 * five). Each tone states its own pair, which the theme emits (`colors.primaryForeground`,
 * `colors.infoForeground`, …); this is the one ink the five share in an appearance: the card's
 * own in light, the primary's paired ink in dark.
 */
export const onTone = () => (isDark() ? colors.primaryForeground : colors.card);

/** A tone's raised fill: the color, a soft top light (the thumb, the lightest neutral) and the thumb's drop. */
export function toneFill(color: string): ViewStyle {
  return {
    backgroundColor: color,
    backgroundImage: `linear-gradient(180deg, ${alpha(colors.card, 0.22)} 0%, ${alpha(colors.card, 0)} 100%)`,
    boxShadow: control("switch").thumbStyle(false).boxShadow,
  };
}

/** The darker surface a gesture plays on. Call it where the style is applied. */
export function stage(): ViewStyle {
  return {
    borderRadius: shape.control,
    borderCurve: "continuous",
    overflow: "hidden",
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.line,
    ...resolveSurface({ role: "inset" }).style,
  };
}

/** The drop under a small colored thumb: a switch thumb's, its fill left to the thumb's own color. */
export function thumbDrop(): ViewStyle {
  return { boxShadow: control("switch").thumbStyle(false).boxShadow };
}

/**
 * A section: this library's `Card` (title, description and a trailing action inside the surface).
 * The gallery draws the title above the surface; `DemoCard` has no trailing slot.
 */
export function Scene(props: {
  title: string;
  subtitle?: string;
  right?: JSX.Element;
  /** The body meets the card's side and bottom edges (`CardContent` `flush`). */
  flush?: boolean;
  children: JSX.Element;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{props.title}</CardTitle>
        <If when={props.subtitle}>
          <CardDescription>{props.subtitle}</CardDescription>
        </If>
        <If when={props.right}>
          <CardAction>{props.right}</CardAction>
        </If>
      </CardHeader>
      <CardContent flush={props.flush}>{props.children}</CardContent>
    </Card>
  );
}

/** A label and the API it uses, the API in code type. */
export function Api(props: { label: string; api: string }) {
  return (
    <View
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "baseline",
        columnGap: 8,
        rowGap: 2,
      }}
    >
      <Text
        style={{
          flexGrow: 1,
          flexShrink: 1,
          minWidth: 140,
          fontSize: density.body,
          color: colors.mutedForeground,
        }}
      >
        {props.label}
      </Text>
      <Text
        style={{
          flexShrink: 1,
          minWidth: 0,
          textAlign: "right",
          fontSize: density.note,
          fontFamily: font.mono,
          color: colors.mutedForeground,
        }}
      >
        {props.api}
      </Text>
    </View>
  );
}

/** A colored square and a label, for a plot's legend (the label alone in the terminal). */
export function Legend(props: { color: string; label: string; value?: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      <If when={!terminal}>
        <View style={{ width: 9, height: 9, borderRadius: 2.5, backgroundColor: props.color }} />
      </If>
      <Text style={{ fontSize: density.body, color: colors.mutedForeground }}>
        {props.label}
        <If when={props.value}>
          <Text style={{ color: colors.foreground, fontVariant: ["tabular-nums"] }}>
            {" "}
            {props.value}
          </Text>
        </If>
      </Text>
    </View>
  );
}

/**
 * Fades and lifts its content in once mounted. `index` staggers siblings 40 ms apart. The kit's
 * `DemoPage` does not, and the library has no entrance.
 */
export function Appear(props: { index?: number; flex?: boolean; children: JSX.Element }) {
  const t = createAnimatedValue(0);
  void t.timing(1, {
    duration: motion.slow.duration,
    easing: motion.slow.timingFunction,
    delay: Math.min(8, props.index ?? 0) * 40,
  });
  return (
    <View
      style={{
        flex: props.flex ? 1 : undefined,
        opacity: t,
        transform: [{ translateY: t.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }],
      }}
    >
      {props.children}
    </View>
  );
}

/** A status capsule in the card's trailing slot. */
export function StatusBadge(props: {
  label: string;
  tone?: "neutral" | "primary" | "info" | "warning" | "success";
}) {
  return <Badge tone={props.tone ?? "neutral"}>{props.label}</Badge>;
}

/**
 * One capsule of a single-select row: the library's `Toggle` with the capsule recipe (`toggle`'s
 * page, "Chips"). Its value is the row's; the row keeps one chosen.
 */
export function Chip(props: { label: string; value: string }) {
  return (
    <Toggle variant="outline" size="lg" value={props.value} style={{ borderRadius: 999 }}>
      {props.label}
    </Toggle>
  );
}

/** A row of chips: scrolled sideways, or wrapped in a terminal, whose columns would cut the last off. */
export function ChipRow(props: {
  children: JSX.Element;
  value: string;
  onValueChange: (value: string) => void;
}) {
  if (terminal) {
    return (
      <ToggleGroup
        inset={false}
        deselectable={false}
        value={[props.value]}
        onValueChange={(next) => {
          if (next[0] != null) props.onValueChange(next[0]);
        }}
        style={{ flexWrap: "wrap", columnGap: TERMINAL_GAP }}
      >
        {props.children}
      </ToggleGroup>
    );
  }
  return (
    <Scroll horizontal scrollbar={false} style={{ height: 40, flexGrow: 0 }}>
      <ToggleGroup
        inset={false}
        deselectable={false}
        value={[props.value]}
        onValueChange={(next) => {
          if (next[0] != null) props.onValueChange(next[0]);
        }}
        style={{ gap: 8 }}
      >
        {props.children}
      </ToggleGroup>
    </Scroll>
  );
}
