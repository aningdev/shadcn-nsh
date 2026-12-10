// The Platform batch's shared bits (its files alone): the gallery's card with a trailing slot, a
// figure, a caption, a row, a legend, an icon tile and the action row its scenes are made of.
// They are rebuilt here rather than reused from another batch's shared file, so this batch owns
// what it draws. Colors come from the theme only, never a literal.
import { alpha, colors, toneColor, type Tone, font } from "@shadcn-nsh/theme";
import { Icon } from "@shadcn-nsh/ui";
import { ChevronRight, type IconNode } from "lucide";
import type { JSX, TextStyle } from "nsh";
import { Text, View } from "nsh";

import {
  Card as UiCard,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/packages/ui/card";
import { ItemMedia } from "@/packages/ui/item";

import { density } from "../look";

/** A card of the gallery's shape: a title and a quieter subtitle, a slot on the trailing edge of
 * the head (a badge, a control), then the scene. `kit`'s `DemoCard` has no trailing slot. */
export function Card(props: {
  title: string;
  subtitle?: string;
  /** The head's trailing edge. */
  right?: JSX.Element;
  children: JSX.Element;
}) {
  return (
    <UiCard>
      <CardHeader>
        <CardTitle>{props.title}</CardTitle>
        <If when={props.subtitle}>
          <CardDescription>{props.subtitle}</CardDescription>
        </If>
        <If when={props.right}>
          <CardAction>{props.right}</CardAction>
        </If>
      </CardHeader>
      <CardContent>{props.children}</CardContent>
    </UiCard>
  );
}

/** A figure the eye lands on: a large tabular value, an optional unit, a quieter note under it. */
export function Figure(props: {
  value: string;
  unit?: string;
  note?: string;
  /** The value's and the note's tone; the text's colors by default. */
  tone?: Tone;
}) {
  const tint = () => (props.tone ? toneColor(props.tone) : colors.foreground);
  return (
    <View style={{ gap: 2 }}>
      <View style={{ flexDirection: "row", alignItems: "baseline", gap: 5 }}>
        <Text
          style={{
            fontSize: 32,
            fontWeight: "600",
            fontVariant: ["tabular-nums"],
            color: tint(),
          }}
        >
          {props.value}
        </Text>
        <If when={props.unit}>
          <Text style={{ fontSize: 17, color: colors.mutedForeground }}>{props.unit}</Text>
        </If>
      </View>
      <If when={props.note}>
        <Text style={{ fontSize: 12, color: props.tone ? tint() : colors.mutedForeground }}>
          {props.note}
        </Text>
      </If>
    </View>
  );
}

/** A caption: a muted line with a quieter note on the trailing edge. */
export function Caption(props: { label: string; note?: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8, minHeight: 16 }}>
      <Text style={{ flex: 1, fontSize: 13, color: colors.mutedForeground }}>{props.label}</Text>
      <If when={props.note}>
        <Text
          style={{ fontSize: 12, color: colors.mutedForeground, fontVariant: ["tabular-nums"] }}
        >
          {props.note}
        </Text>
      </If>
    </View>
  );
}

/** A row of a list: a hairline above it unless it is the first, a roomy tap target. */
export function Row(props: { first?: boolean; children: JSX.Element }) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        minHeight: density.row,
        paddingVertical: 8,
        borderTopWidth: props.first ? 0 : 1,
        borderTopColor: colors.line,
      }}
    >
      {props.children}
    </View>
  );
}

/** A legend mark: a small colored square with a word beside it. */
export function Legend(props: { color: string; label: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      <View style={{ width: 9, height: 9, borderRadius: 3, backgroundColor: props.color }} />
      <Text style={{ fontSize: 13, color: colors.mutedForeground }}>{props.label}</Text>
    </View>
  );
}

/** A tappable row with an icon tile, a title, a detail and a chevron. */
export function ActionRow(props: {
  first?: boolean;
  icon: IconNode;
  tint: string;
  title: string;
  detail: string;
  onPress: () => void;
}) {
  return (
    <View
      focusable
      accessibilityLabel={props.title}
      onPress={props.onPress}
      hoverStyle={{ backgroundColor: alpha(colors.foreground, 0.04) }}
      activeStyle={{ backgroundColor: alpha(colors.foreground, 0.08) }}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        minHeight: density.row,
        paddingVertical: 6,
        paddingHorizontal: 8,
        marginHorizontal: -8,
        borderRadius: 8,
        borderTopWidth: props.first ? 0 : 1,
        borderTopColor: colors.line,
      }}
    >
      <ItemMedia
        variant="icon"
        style={{
          width: 34,
          height: 34,
          borderRadius: 10,
          borderColor: "transparent",
          backgroundColor: alpha(props.tint, 0.14),
        }}
      >
        <Icon icon={props.icon} size={16} tint={props.tint} />
      </ItemMedia>
      <View style={{ flex: 1, minWidth: 0, gap: 1, paddingVertical: 4 }}>
        <Text style={{ fontSize: 15, color: colors.foreground }}>{props.title}</Text>
        <Text style={{ fontSize: 12, color: colors.mutedForeground }}>{props.detail}</Text>
      </View>
      <Icon icon={ChevronRight} size={14} tint={colors.mutedForeground} />
    </View>
  );
}

/** What a scene last reported, in one line: the hint until something happens. */
export function Result(props: {
  label: string;
  value: { text: string; tone: Tone } | null;
  empty?: string;
}) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10, minHeight: 24 }}>
      <Text style={{ flex: 1, fontSize: 13, color: colors.mutedForeground }}>{props.label}</Text>
      <If
        when={props.value}
        else={
          <Text style={{ fontSize: 13, color: colors.mutedForeground }}>
            {props.empty ?? "None yet"}
          </Text>
        }
      >
        <Text style={{ fontSize: 13, color: colors.foreground }}>{props.value?.text}</Text>
      </If>
    </View>
  );
}

/** The small print under a scene: where its data lives, what the platform needs. */
export function Note(props: { children: string }) {
  return <Text style={{ fontSize: 12, color: colors.mutedForeground }}>{props.children}</Text>;
}

/** A mono run's style, in the given size and ink. */
export function monoText(size = 12, color: string = colors.foreground): TextStyle {
  return { fontSize: size, fontFamily: font.mono, color, fontVariant: ["tabular-nums"] };
}

/** `1 char` / `N chars`, as the gallery counts. */
export function count(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}
