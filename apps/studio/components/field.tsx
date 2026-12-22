import { colors } from "@shadcn-nsh/theme";
import { Text, View, type JSX } from "nsh";

import { IconButton } from "@/packages/ui/button";
import { Undo2 } from "@/packages/ui/lib/icons";

import { ChangedDot } from "./changed-dot";
import { InfoTip } from "./info-tip";

/** A field's label row: changed dot, label, info tip, value and reset button. */
export function FieldLabel(props: {
  label: string;
  value?: string;
  hint?: string;
  changed?: boolean;
  onReset?: () => void;
}) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 4, minWidth: 0 }}>
      {props.changed ? <ChangedDot testID={`dot-${props.label}`} /> : null}
      <Text style={{ fontSize: 13, color: colors.foreground, flexShrink: 1 }}>{props.label}</Text>
      {props.hint === undefined ? null : <InfoTip label={props.label} text={props.hint} />}
      {props.value === undefined ? null : (
        <Text
          style={{
            fontSize: 12,
            color: colors.mutedForeground,
            fontVariant: ["tabular-nums"],
          }}
        >
          {props.value}
        </Text>
      )}
      {props.changed ? (
        <IconButton
          variant="ghost"
          size="sm"
          icon={Undo2}
          accessibilityLabel={`Reset ${props.label}`}
          onPress={() => props.onReset?.()}
          style={{ width: 20, height: 20, padding: 0 }}
        />
      ) : null}
    </View>
  );
}

/** A labeled setting: label row above its control. */
export function Field(props: {
  label: string;
  value?: string;
  hint?: string;
  changed?: boolean;
  onReset?: () => void;
  children?: JSX.Element | (JSX.Element | null)[];
}) {
  return (
    <View style={{ width: "100%", gap: 6 }}>
      <FieldLabel
        label={props.label}
        value={props.value}
        hint={props.hint}
        changed={props.changed}
        onReset={props.onReset}
      />
      {props.children}
    </View>
  );
}

/** A setting with its label beside its control on one line. */
export function RowField(props: {
  label: string;
  hint?: string;
  changed?: boolean;
  onReset?: () => void;
  children?: JSX.Element;
}) {
  return (
    <View
      style={{
        width: "100%",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
      }}
    >
      <View style={{ flex: 1, minWidth: 0 }}>
        <FieldLabel
          label={props.label}
          hint={props.hint}
          changed={props.changed}
          onReset={props.onReset}
        />
      </View>
      {props.children}
    </View>
  );
}
