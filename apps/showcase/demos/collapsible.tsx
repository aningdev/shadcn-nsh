import { colors, feedback, font, rounded, shape, stroke, terminal } from "@shadcn-nsh/theme";
// Collapsible: the official gallery's scene (`references/nsh/examples/gallery/demos/Controls.tsx`,
// the Collapsible demo) with this library's parts — details under a summary, kept while
// collapsed: what storage holds, a switch among the advanced options, and questions whose one
// answer open at a time makes them an accordion.
import { platform, signal, Text, View, type ViewStyle } from "nsh";

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/packages/ui/collapsible";
import { Switch } from "@/packages/ui/switch";

import { DemoCard, DemoPage } from "../kit";
import { controlSize } from "../look";

/** How far a row's hover fill reaches past its content on each side (none in the terminal). */
const ROW_BLEED = terminal ? 0 : 8;

/**
 * A row that is a control (a `Switch`, a `Checkbox`, a `RadioGroupItem`): at least
 * `controlSize.row` tall, its items on one line, `controlSize.padding` off its edges, its fill
 * reaching `ROW_BLEED` past the content so the content stays where the section's padding puts it.
 * Hovered it takes the accent wash, pressed it dims, focused it keeps the ring, disabled it fades.
 */
function listRow(o?: { first?: boolean; start?: number; style?: ViewStyle }) {
  return {
    get style(): ViewStyle {
      return {
        minHeight: controlSize.row,
        flexDirection: "row",
        alignItems: "center",
        gap: controlSize.gap,
        paddingVertical: controlSize.padding,
        paddingTop: controlSize.padding + (o?.first || terminal ? 0 : 1),
        marginHorizontal: -ROW_BLEED,
        paddingStart: ROW_BLEED + (o?.start ?? 0),
        paddingEnd: ROW_BLEED,
        ...rounded(shape.control),
        ...o?.style,
      };
    },
    get hoverStyle(): ViewStyle {
      return { backgroundColor: colors.accent };
    },
    get activeStyle(): ViewStyle {
      return { opacity: feedback.passive.pressedOpacity };
    },
    get focusVisibleStyle(): ViewStyle {
      return feedback.focusRing();
    },
    get disabledStyle(): ViewStyle {
      return { opacity: feedback.disabled.contentOpacity };
    },
  };
}

/** The hairline above a row that is not the first, inset `ROW_BLEED` from its fill's edge. */
function RowDivider(props: { show: boolean }) {
  if (!props.show || terminal) return null;
  return (
    <View
      style={{
        pointerEvents: "none",
        position: "absolute",
        top: 0,
        left: ROW_BLEED,
        right: ROW_BLEED,
        height: stroke.hairline,
        backgroundColor: colors.line,
      }}
    />
  );
}

/** A row's label, with a quieter line under it when there is one (`strong`: the row that leads others). */
function RowLabel(props: { label: string; detail?: string; strong?: boolean }) {
  return (
    <View style={{ flex: 1, minWidth: platform.desktop ? 96 : undefined, gap: 2 }}>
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
import { settle, settleOn } from "./navigation-shared";

/** The page's sizes, as the controls' tier gives them. */
const size = controlSize;

const FAQ = [
  {
    q: "Can I change my plan later?",
    a: "Yes. A new plan starts at once, and what is left of the old one is credited to your next invoice.",
  },
  {
    q: "What happens to my photos if I cancel?",
    a: "They stay yours: you can download them for 30 days, then the library is deleted for good.",
  },
  {
    q: "Do you offer a discount for teams?",
    a: "Teams of ten or more pay 20% less per seat, billed once a year.",
  },
];

const USAGE: [string, string][] = [
  ["Photos", "120 GB"],
  ["Apps", "54 GB"],
  ["System", "38 GB"],
];

/** A summary row: its label, a quieter line, and the chevron the trigger draws, which turns as
 * it opens. */
function Summary(props: { label: string; detail?: string; first?: boolean }) {
  return (
    <CollapsibleTrigger first={props.first} accessibilityLabel={props.label}>
      <View style={{ flexDirection: "row", alignItems: "center", flexGrow: 1 }}>
        <RowLabel label={props.label} detail={props.detail} />
      </View>
    </CollapsibleTrigger>
  );
}

/** Details under a summary, kept while collapsed: what storage holds, and a switch among the
 * advanced options. */
function Disclosure(props: { log: (text: string) => void }) {
  const storage = signal(false);
  const advanced = signal(false);
  const originals = signal(false);
  // The content settles in as a section opens (the collapsible adds it
  // then, and takes it out at once as it closes).
  const storageIn = settleOn(storage);
  const advancedIn = settleOn(advanced);
  return (
    <DemoCard title="Collapsible" subtitle="Details under a summary, kept while collapsed">
      <Collapsible
        open={storage()}
        onOpenChange={({ open }) => {
          storage.set(open);
          props.log(`Storage: ${open ? "expanded" : "collapsed"}`);
        }}
      >
        <Summary first label="Storage" detail="212 GB of 256 GB used" />
        <CollapsibleContent>
          <View style={{ ...settle(storageIn), paddingStart: size.gap, gap: size.padding }}>
            <Each of={USAGE}>
              {(u) => (
                <View style={{ flexDirection: "row", alignItems: "center", minHeight: size.line }}>
                  <Text style={{ flex: 1, fontSize: size.label, color: colors.mutedForeground }}>
                    {u()[0]}
                  </Text>
                  <Text
                    style={{
                      fontSize: size.label,
                      color: colors.mutedForeground,
                      fontVariant: ["tabular-nums"],
                    }}
                  >
                    {u()[1]}
                  </Text>
                </View>
              )}
            </Each>
          </View>
        </CollapsibleContent>
      </Collapsible>
      <Collapsible
        open={advanced()}
        onOpenChange={({ open }) => {
          advanced.set(open);
          props.log(`Advanced: ${open ? "expanded" : "collapsed"}`);
        }}
      >
        <Summary label="Advanced" detail="Options most people leave alone" />
        <CollapsibleContent panel={{ start: size.gap, end: size.gap }}>
          <View style={settle(advancedIn)}>
            <Switch
              checked={originals()}
              onChange={({ checked: on }) => {
                originals.set(on);
                props.log(`Keep originals: ${on ? "on" : "off"}`);
              }}
              accessibilityLabel="Keep originals"
              {...listRow({ style: { flexDirection: "row-reverse" } })}
            >
              <RowDivider show />
              <RowLabel
                label="Keep originals"
                detail={originals() ? "Edits are saved as copies" : "Edits replace the photo"}
              />
            </Switch>
          </View>
        </CollapsibleContent>
      </Collapsible>
    </DemoCard>
  );
}

/** Questions: one answer open at a time, as an accordion. */
function Faq(props: { log: (text: string) => void }) {
  const open = signal<string | null>(FAQ[0]!.q);
  function Item(props: { q: string; a: string; first: boolean; log: (text: string) => void }) {
    const t = settleOn(() => open() === props.q);
    return (
      <Collapsible
        open={open() === props.q}
        onOpenChange={({ open: next }) => {
          open.set(next ? props.q : null);
          props.log(next ? `${props.q}: expanded` : `${props.q}: collapsed`);
        }}
      >
        <Summary first={props.first} label={props.q} />
        <CollapsibleContent>
          <View style={{ ...settle(t), paddingBottom: size.padding + 4, paddingEnd: 24 }}>
            <Text
              style={{
                fontSize: size.label,
                lineHeight: Math.round(size.label * 1.5),
                color: colors.mutedForeground,
              }}
            >
              {props.a}
            </Text>
          </View>
        </CollapsibleContent>
      </Collapsible>
    );
  }
  return (
    <DemoCard title="Accordion" subtitle="Questions: one answer open at a time">
      <Each of={FAQ}>
        {(f, i) => <Item q={f().q} a={f().a} first={i() === 0} log={props.log} />}
      </Each>
    </DemoCard>
  );
}

export function CollapsibleDemo() {
  const last = signal("—");
  const log = (text: string) => last.set(text);
  return (
    <DemoPage title="Collapsible" note={() => `Last event: ${last()}`}>
      <Disclosure log={log} />
      <Faq log={log} />
    </DemoPage>
  );
}
