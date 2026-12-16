import { colors } from "@shadcn-nsh/theme";
import { Text, View, type JSX } from "nsh";

/** A titled group of controls in the configuration panel. */
export function Section(props: { title: string; children?: JSX.Element | (JSX.Element | null)[] }) {
  return (
    <View style={{ gap: 12 }}>
      <Text style={{ fontSize: 12, fontWeight: "600", color: colors.mutedForeground }}>
        {props.title}
      </Text>
      {props.children}
    </View>
  );
}

/** A short line of helper text under a control. */
export function Hint(props: { children: string }) {
  return <Text style={{ fontSize: 11, color: colors.mutedForeground }}>{props.children}</Text>;
}

/** A label above a control, with an optional trailing value. */
export function FieldLabel(props: { label: string; value?: string }) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
      }}
    >
      <Text style={{ fontSize: 13, color: colors.foreground }}>{props.label}</Text>
      {props.value === undefined ? null : (
        <Text
          style={{ fontSize: 12, color: colors.mutedForeground, fontVariant: ["tabular-nums"] }}
        >
          {props.value}
        </Text>
      )}
    </View>
  );
}
