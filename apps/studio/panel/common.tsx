import { colors } from "@shadcn-nsh/theme";
import { Text, View, type JSX } from "nsh";

import { Button, IconButton } from "@/packages/ui/button";
import { Info } from "@/packages/ui/lib/icons";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/packages/ui/tooltip";

export function InfoTip(props: { label: string; text: string }) {
  return (
    <Tooltip delay={250}>
      <TooltipTrigger>
        <IconButton
          variant="ghost"
          size="sm"
          icon={Info}
          accessibilityLabel={`About ${props.label}`}
          style={{ width: 20, height: 20, padding: 0 }}
        />
      </TooltipTrigger>
      <TooltipContent rich side="bottom" align="start" collisionPadding={8}>
        <Text style={{ width: 240, fontSize: 12, lineHeight: 17 }}>{props.text}</Text>
      </TooltipContent>
    </Tooltip>
  );
}

/** A titled group of controls in the configuration panel, with a section Reset when changed. */
export function Section(props: {
  title: string;
  hint?: string;
  changed?: boolean;
  onReset?: () => void;
  children?: JSX.Element | (JSX.Element | null)[];
}) {
  return (
    <View style={{ gap: 12 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <Text style={{ fontSize: 12, fontWeight: "600", color: colors.mutedForeground }}>
            {props.title}
          </Text>
          {props.hint === undefined ? null : <InfoTip label={props.title} text={props.hint} />}
        </View>
        {props.changed ? (
          <Button variant="ghost" size="sm" onPress={() => props.onReset?.()}>
            Reset
          </Button>
        ) : null}
      </View>
      {props.children}
    </View>
  );
}

/** A label above a control, an optional info tooltip, and an optional value + Changed marker. */
export function FieldLabel(props: {
  label: string;
  value?: string;
  hint?: string;
  changed?: boolean;
}) {
  return (
    <View style={{ gap: 4 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <Text style={{ fontSize: 13, color: colors.foreground }}>{props.label}</Text>
          {props.hint === undefined ? null : <InfoTip label={props.label} text={props.hint} />}
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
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
            <Text style={{ fontSize: 10, fontWeight: "600", color: colors.primary }}>Changed</Text>
          ) : null}
        </View>
      </View>
    </View>
  );
}
