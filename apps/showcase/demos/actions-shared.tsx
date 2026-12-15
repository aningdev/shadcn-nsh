// The Actions and Styling batch's shared bits (its files alone): a card whose head takes a
// trailing control, the one-line event log the official scenes end on, a tooltip with a
// shortcut, and the glyph table the tool demos draw from Lucide's grid. Colors come from the
// theme only, never a literal.
import { colors, font } from "@shadcn-nsh/theme";
import { Text } from "nsh";

import { tooltipBubble } from "@/packages/ui/tooltip";

/** What a scene last reported, in one line: the hint until something happens. */
export function LastEvent(props: { value: string | null; hint: string }) {
  return (
    <If
      when={props.value}
      else={<Text style={{ fontSize: 12, color: colors.mutedForeground }}>{props.hint}</Text>}
    >
      <Text style={{ fontSize: 12, fontFamily: font.mono, color: colors.foreground }}>
        {props.value}
      </Text>
    </If>
  );
}

/** A tooltip's bubble: the tool's name and, in the quieter ink, its shortcut. */
export function Tip(props: { label: string; shortcut?: string }) {
  return tooltipBubble(props.label, { shortcut: props.shortcut });
}

/** The log the scenes end on: the newest line first, the rest quieter, five at most. */
export function note(lines: string[], line: string): string[] {
  return [line, ...lines].slice(0, 5);
}
