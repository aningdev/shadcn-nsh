import {
  colors,
  feedback,
  font,
  motion,
  rounded,
  shape,
  surface,
  terminal,
} from "@shadcn-nsh/theme";
import { Icon } from "@shadcn-nsh/ui";
// Accordion: the official gallery's scene (`references/nsh/examples/gallery/demos/AccordionDemo.tsx`)
// with this library's parts — an FAQ that opens one answer at a time (gift wrap coming later), and
// a settings page whose sections open together, with switches, a radio group and a nested accordion
// inside. `nsh/base`'s Accordion owns the expanded state screen readers hear and the panels'
// reveal; the app owns `value` (the open items) and every look.
import { ArrowDown, ArrowUp, Bell, Star, type IconNode } from "lucide";
import type { JSX } from "nsh";
import { platform, signal, Text, View, type ViewStyle } from "nsh";

import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/packages/ui/accordion";
import { Badge } from "@/packages/ui/badge";
import { Button } from "@/packages/ui/button";
import { RadioGroupItem, RadioGroup, RadioRing } from "@/packages/ui/radio-group";
import { Switch } from "@/packages/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/packages/ui/tabs";

import { DemoCard, DemoPage, insetSurface } from "../kit";
import { controlSize } from "../look";

const pointer = platform.desktop;
/** The sizes of the page: a pointer's compact tier, a touch screen's roomier one. */
const size = controlSize;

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

/** A colour role as a transition class, off while the user asks for less motion. */
function motionClass(): string {
  const timing = motion.state;
  const curve = timing.timingFunction;
  const ease = Array.isArray(curve) ? `ease-[cubic-bezier(${curve.join(",")})]` : "ease-out";
  return `transition-colors duration-[${timing.duration}ms] ${ease} motion-reduce:transition-none`;
}

/** The hairline between two items. */
function Divider(props: { show: boolean }) {
  return <View style={{ height: props.show ? 1 : 0, backgroundColor: colors.line }} />;
}

/**
 * An item's heading: its trigger is the row — a leading icon, the title and its summary — then the
 * chevron, which turns as the item opens. A disabled one takes no presses and dims.
 */
function Heading(props: {
  title: string;
  detail?: string;
  leading?: JSX.Element;
  disabled?: boolean;
  level?: number;
}) {
  return (
    <AccordionHeader level={props.level}>
      <AccordionTrigger first disabled={props.disabled}>
        {props.leading}
        <RowLabel label={props.title} detail={props.detail} />
      </AccordionTrigger>
    </AccordionHeader>
  );
}

const FAQ: {
  value: string;
  icon: IconNode;
  question: string;
  answer: string[];
  disabled?: boolean;
}[] = [
  {
    value: "shipping",
    icon: ArrowUp,
    question: "When will my order ship?",
    answer: [
      "Orders placed before 2 pm leave the warehouse the same day.",
      "Standard delivery takes two to five working days; express arrives the next day.",
    ],
  },
  {
    value: "returns",
    icon: ArrowDown,
    question: "How do I return an item?",
    answer: [
      "Open the order, choose Return and print the label.",
      "Drop the parcel at any carrier point within 30 days: the refund lands in three to five days.",
    ],
  },
  {
    value: "warranty",
    icon: Star,
    question: "What does the warranty cover?",
    answer: [
      "Two years against defects in materials and workmanship.",
      "Repairs, parts and labour are included; accidental damage is not.",
    ],
  },
  {
    value: "gift",
    icon: Bell,
    question: "Can I add gift wrapping?",
    answer: ["Gift wrapping opens with the holiday season."],
    disabled: true,
  },
];

/** An FAQ, one answer open at a time; gift wrap comes later. */
function Faq(props: { log: (text: string) => void }) {
  const open = signal<string[]>(["shipping"]);
  const question = () => FAQ.find((q) => q.value === open()[0])?.question;
  return (
    <DemoCard title="FAQ" subtitle="One open at a time; gift wrap comes later" style={{ gap: 10 }}>
      <View style={{ flexDirection: "row" }}>
        <Badge tone={open().length ? "primary" : "neutral"}>
          {open().length ? "1 open" : "All closed"}
        </Badge>
      </View>
      <Accordion
        value={open()}
        onValueChange={(value) => {
          open.set(value);
          props.log(value.length ? `FAQ: ${value.join(", ")}` : "FAQ: all closed");
        }}
      >
        <Each of={FAQ}>
          {(q, i) => (
            <AccordionItem value={q().value} disabled={q().disabled}>
              <Divider show={i() !== 0} />
              <Heading
                title={q().question}
                disabled={q().disabled}
                leading={
                  <View
                    style={{
                      width: size.control + 6,
                      height: size.control + 6,
                      ...rounded(7),
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: open().includes(q().value)
                        ? colors.primary
                        : colors.secondary,
                      boxShadow: open().includes(q().value)
                        ? surface("primary").style.boxShadow
                        : surface("raised").style.boxShadow,
                    }}
                    class={motionClass()}
                  >
                    <Icon
                      icon={q().icon}
                      size={size.check}
                      tint={
                        open().includes(q().value)
                          ? colors.primaryForeground
                          : colors.mutedForeground
                      }
                    />
                  </View>
                }
              />
              <AccordionPanel
                reveal
                accessibilityLabel={q().question}
                start={size.control + 6 + size.gap}
              >
                <Each of={q().answer}>
                  {(line) => (
                    <Text
                      style={{
                        fontSize: size.label,
                        lineHeight: Math.round(size.label * 1.45),
                        color: colors.mutedForeground,
                      }}
                    >
                      {line()}
                    </Text>
                  )}
                </Each>
              </AccordionPanel>
            </AccordionItem>
          )}
        </Each>
      </Accordion>
      <Text style={{ fontSize: size.detail, color: colors.mutedForeground }}>
        {question() ? `Reading: ${question()}` : "Pick a question to read its answer"}
      </Text>
    </DemoCard>
  );
}

/** A settings row with a switch, the label and its quieter line leading. */
function Toggle(props: {
  label: string;
  detail: string;
  on: boolean;
  set: (on: boolean) => void;
  log: (text: string) => void;
}) {
  return (
    <Switch
      checked={props.on}
      onCheckedChange={(checked) => {
        props.set(checked);
        props.log(`${props.label}: ${checked ? "on" : "off"}`);
      }}
      accessibilityLabel={props.label}
      {...listRow({ first: true, style: { flexDirection: "row-reverse" } })}
    >
      <RowLabel label={props.label} detail={props.detail} />
    </Switch>
  );
}

/** One row of the profile-visibility group: the ring is the group the row sinks with. */
function Choice(props: {
  label: string;
  detail: string;
  on: boolean;
  set: (label: string) => void;
  log: (text: string) => void;
}) {
  return (
    <RadioGroupItem
      checked={props.on}
      onCheckedChange={() => {
        props.set(props.label);
        props.log(`Profile visible to: ${props.label}`);
      }}
      accessibilityLabel={props.label}
      class="group"
      {...listRow({ first: true })}
    >
      <RadioRing on={props.on} />
      <RowLabel label={props.label} detail={props.detail} />
    </RadioGroupItem>
  );
}

/** A settings page: several sections open at once, one nested. */
function Settings(props: { log: (text: string) => void }) {
  const SECTIONS = ["notifications", "privacy", "display", "advanced"];
  const open = signal<string[]>(["notifications"]);
  const nested = signal<string[]>([]);
  const alerts = signal({ messages: true, mentions: true, digest: false });
  const visibility = signal("Contacts");
  const textSize = signal<"small" | "default" | "large">("default");
  const cellular = signal(true);
  const bounds = signal(false);
  const onCount = () => Object.values(alerts()).filter(Boolean).length;
  const change = (value: string[]) => {
    open.set(value);
    props.log(`Settings: ${value.length ? value.join(", ") : "all closed"}`);
  };

  return (
    <DemoCard title="Settings" subtitle="Several open at once, one nested" style={{ gap: 10 }}>
      <View style={{ alignSelf: "flex-end" }}>
        <Button
          variant="secondary"
          size="sm"
          onPress={() => change(open().length === SECTIONS.length ? [] : SECTIONS)}
        >
          {open().length === SECTIONS.length ? "Collapse all" : "Expand all"}
        </Button>
      </View>
      <Accordion multiple value={open()} onValueChange={(value) => change(value)}>
        <AccordionItem value="notifications">
          <Heading title="Notifications" detail={`${onCount()} of 3 on`} />
          <AccordionPanel reveal accessibilityLabel="Notifications" start={8}>
            <Toggle
              label="Messages"
              detail="A banner for every new message"
              on={alerts().messages}
              set={(on) => alerts.set({ ...alerts(), messages: on })}
              log={props.log}
            />
            <Toggle
              label="Mentions"
              detail="When someone writes your name"
              on={alerts().mentions}
              set={(on) => alerts.set({ ...alerts(), mentions: on })}
              log={props.log}
            />
            <Toggle
              label="Weekly digest"
              detail="A summary every Monday morning"
              on={alerts().digest}
              set={(on) => alerts.set({ ...alerts(), digest: on })}
              log={props.log}
            />
          </AccordionPanel>
        </AccordionItem>
        <Divider show />
        <AccordionItem value="privacy">
          <Heading title="Privacy" detail={`Profile visible to ${visibility().toLowerCase()}`} />
          <AccordionPanel reveal accessibilityLabel="Privacy" start={8}>
            <RadioGroup accessibilityLabel="Profile visibility">
              <Choice
                label="Everyone"
                detail="Anyone with the app can find you"
                on={visibility() === "Everyone"}
                set={(label) => visibility.set(label)}
                log={props.log}
              />
              <Choice
                label="Contacts"
                detail="Only people in your address book"
                on={visibility() === "Contacts"}
                set={(label) => visibility.set(label)}
                log={props.log}
              />
              <Choice
                label="Nobody"
                detail="Hidden from search and suggestions"
                on={visibility() === "Nobody"}
                set={(label) => visibility.set(label)}
                log={props.log}
              />
            </RadioGroup>
          </AccordionPanel>
        </AccordionItem>
        <Divider show />
        <AccordionItem value="display">
          <Heading title="Display" detail={`Text size: ${textSize()}`} />
          <AccordionPanel reveal accessibilityLabel="Display">
            <Tabs
              value={textSize()}
              onValueChange={(value) => {
                textSize.set(value as "small" | "default" | "large");
                props.log(`Text size: ${value}`);
              }}
            >
              <TabsList size={pointer ? "sm" : "default"} fill>
                <TabsTrigger value="small">Small</TabsTrigger>
                <TabsTrigger value="default">Default</TabsTrigger>
                <TabsTrigger value="large">Large</TabsTrigger>
              </TabsList>
            </Tabs>
            <View style={{ ...insetSurface(), padding: 12 }}>
              <Text
                style={{
                  fontSize: { small: 13, default: 15, large: 18 }[textSize()],
                  color: colors.foreground,
                }}
              >
                The quick brown fox jumps over the lazy dog.
              </Text>
            </View>
          </AccordionPanel>
        </AccordionItem>
        <Divider show />
        <AccordionItem value="advanced">
          <Heading title="Advanced" detail="Options most people leave alone" />
          <AccordionPanel reveal accessibilityLabel="Advanced" start={size.gap}>
            {/* An accordion inside a panel: its own value, one section at a time, headings a
                  level down. */}
            <Accordion
              value={nested()}
              onValueChange={(value) => {
                nested.set(value);
                props.log(`Advanced: ${value.length ? value.join(", ") : "all closed"}`);
              }}
            >
              <AccordionItem value="network">
                <Heading
                  level={4}
                  title="Network"
                  detail={cellular() ? "Cellular data on" : "Wi-Fi only"}
                />
                <AccordionPanel reveal accessibilityLabel="Network" start={8}>
                  <Toggle
                    label="Use cellular data"
                    detail="Sync when Wi-Fi is not around"
                    on={cellular()}
                    set={(on) => cellular.set(on)}
                    log={props.log}
                  />
                </AccordionPanel>
              </AccordionItem>
              <Divider show />
              <AccordionItem value="developer">
                <Heading level={4} title="Developer" detail="Tools for building the app" />
                <AccordionPanel reveal accessibilityLabel="Developer" start={8}>
                  <Toggle
                    label="Show layout bounds"
                    detail="Outline every view on screen"
                    on={bounds()}
                    set={(on) => bounds.set(on)}
                    log={props.log}
                  />
                </AccordionPanel>
              </AccordionItem>
            </Accordion>
          </AccordionPanel>
        </AccordionItem>
      </Accordion>
    </DemoCard>
  );
}

export function AccordionDemo() {
  const last = signal("—");
  const log = (text: string) => last.set(text);
  return (
    <DemoPage title="Accordion" note={() => `Last event: ${last()}`}>
      <Faq log={log} />
      <Settings log={log} />
    </DemoPage>
  );
}
