// Toggle: the official gallery's scene (`references/nsh/examples/gallery/demos/ToggleDemo.tsx`) with
// this library's parts — a text formatting toolbar (any number of marks, exactly one alignment),
// a view switcher of two icon-only tabs whose thumb springs between grid and list, a favorite star
// that fills its accent wash, the sizes and looks, and a group the app locks. `nsh/base`'s Toggle
// owns the pressed state screen readers hear and the focus; `ToggleGroup` makes one Tab stop of
// them and the arrow keys move within it. Which toggles are on is the app's.
import { colors, terminal } from "@shadcn-nsh/theme";
import { Icon } from "@shadcn-nsh/ui";
import {
  Bell,
  Blocks,
  Bold,
  FileText,
  FolderInput,
  Images,
  Italic,
  LayoutGrid,
  List,
  Link as LinkIcon,
  MessageCircle,
  Pencil,
  ScrollText,
  Star,
  Strikethrough,
  Table,
  TextAlignCenter,
  TextAlignEnd,
  TextAlignJustify,
  TextAlignStart,
  Underline,
  type IconNode,
} from "lucide";
import { platform, signal, Text, View, type ViewStyle } from "nsh";

import { Badge } from "@/packages/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/packages/ui/tabs";
import {
  Toggle,
  ToggleGroup,
  toggleLabel,
  type ToggleLookOptions,
  type ToggleSize,
} from "@/packages/ui/toggle";
import { Toolbar, ToolbarSeparator } from "@/packages/ui/toolbar";
import { tooltipBubble } from "@/packages/ui/tooltip";

import { LastEvent } from "../../components/actions";
import { DemoPage } from "../../components/kit";
import { CaptionRow, LabeledToggle } from "../../components/navigation";
import { Card } from "../../components/platform";

const pointer = platform.desktop;

/**
 * What a toggle shows: a Lucide icon, and a label after it. A terminal draws no icons: an
 * icon-only toggle shows `short` there (its label when unset), as text.
 */
type Content = {
  icon?: IconNode;
  text?: string;
  short?: string;
};

/**
 * A toolbar toggle in the `Toggle`'s own look: bare (`ghost`) or on a field's edge
 * (`outline`) while off, the chosen ground while pressed; the pointer's hover and the focus ring as
 * every control's. Its label is what screen readers say and, with a pointer, its tooltip.
 */
function Tool(
  props: Content & {
    label: string;
    /** Its value in the group around it; a toggle of its own has none. */
    value?: string;
    /** A toggle of its own is pressed by this; in a group the group's value says so. */
    pressed?: boolean;
    /** What a toggle of its own reports; a toggle in a group reports through the group. */
    onChange?: (pressed: boolean) => void;
    disabled?: boolean;
    size?: ToggleSize;
    variant?: "ghost" | "outline";
  },
) {
  const text = () => props.text ?? (terminal ? (props.short ?? props.label) : undefined);
  const o = (): ToggleLookOptions => ({
    size: props.size,
    variant: props.variant,
    text: !!props.text,
    on: () => props.pressed,
    disabled: () => props.disabled,
  });
  return (
    <Toggle
      value={props.value}
      pressed={props.pressed}
      disabled={props.disabled}
      accessibilityLabel={props.label}
      tooltip={props.text ? undefined : tooltipBubble(props.label)}
      onPressedChange={(on) => props.onChange?.(on)}
      text={!!props.text}
      size={props.size}
      variant={props.variant}
      icon={props.icon}
    >
      <If when={text()}>
        <Text style={toggleLabel(o())}>{text()}</Text>
      </If>
    </Toggle>
  );
}

type Align = "left" | "center" | "right" | "justify";

/** An alignment in words, for the caption. */
const ALIGNED: Record<Align, string> = {
  left: "left aligned",
  center: "centered",
  right: "right aligned",
  justify: "justified",
};

const MARKS: { value: string; icon: IconNode; label: string; short?: string }[] = [
  { value: "bold", icon: Bold, label: "Bold" },
  { value: "italic", icon: Italic, label: "Italic" },
  { value: "underline", icon: Underline, label: "Underline" },
  { value: "strike", icon: Strikethrough, label: "Strikethrough", short: "Strike" },
];
const ALIGNS: { value: Align; label: string; icon: IconNode; short?: string }[] = [
  { value: "left", label: "Align left", icon: TextAlignStart, short: "Left" },
  { value: "center", label: "Align center", icon: TextAlignCenter, short: "Center" },
  { value: "right", label: "Align right", icon: TextAlignEnd, short: "Right" },
  { value: "justify", label: "Justify", icon: TextAlignJustify },
];

/** The files the view switcher shows, each with the icon of its kind. */
const FILES: { name: string; kind: string; size: string; icon: IconNode }[] = [
  { name: "Roadmap", kind: "Board", size: "24 cards", icon: Blocks },
  { name: "Q3 report", kind: "PDF", size: "2.4 MB", icon: FileText },
  { name: "Launch", kind: "Deck", size: "18 slides", icon: Images },
  { name: "Brand kit", kind: "Folder", size: "36 files", icon: FolderInput },
  { name: "Interviews", kind: "Notes", size: "9 pages", icon: ScrollText },
  { name: "Budget", kind: "Sheet", size: "4 tabs", icon: Table },
];

/** The toolbar a toolbar row sits in: an inset track around its toggles. */
const track = (): ViewStyle => ({ alignSelf: "flex-start" });

/** What the demo's cards report last: one line, above the fold of the demo. */
const last = signal("—");

function Formatting() {
  const marks = signal<string[]>(["bold"]);
  const align = signal<Align>("left");
  const has = (m: string) => marks().includes(m);
  const decoration = () =>
    has("underline") && has("strike")
      ? "underline line-through"
      : has("underline")
        ? "underline"
        : has("strike")
          ? "line-through"
          : "none";
  return (
    <Card title="Text formatting" subtitle="Marks any number at once; the alignment exactly one">
      <Toolbar style={{ alignSelf: "flex-start" }} accessibilityLabel="Text formatting">
        <ToggleGroup
          inset={false}
          multiple
          value={marks()}
          onValueChange={(next) => {
            const changed = MARKS.find((m) => next.includes(m.value) !== has(m.value));
            marks.set(next);
            if (changed)
              last.set(`${changed.label}: ${next.includes(changed.value) ? "on" : "off"}`);
          }}
        >
          <Each of={MARKS}>
            {(m) => <Tool value={m().value} icon={m().icon} label={m().label} short={m().short} />}
          </Each>
        </ToggleGroup>
        <ToolbarSeparator />
        <ToggleGroup
          inset={false}
          deselectable={false}
          value={[align()]}
          onValueChange={(next) => {
            // Exactly one: the pressed one stays pressed.
            const chosen = ALIGNS.find((a) => a.value === next[0]);
            if (!chosen) return;
            align.set(chosen.value);
            last.set(`Align: ${chosen.value}`);
          }}
        >
          <Each of={ALIGNS}>
            {(a) => <Tool value={a().value} icon={a().icon} label={a().label} short={a().short} />}
          </Each>
        </ToggleGroup>
      </Toolbar>
      <View
        style={{
          padding: 12,
          borderRadius: 8,
          backgroundColor: colors.muted,
          borderWidth: 1,
          borderColor: colors.line,
        }}
      >
        <Text
          style={{
            fontSize: pointer ? 14 : 16,
            lineHeight: pointer ? 21 : 24,
            color: colors.foreground,
            fontWeight: has("bold") ? "700" : "400",
            fontStyle: has("italic") ? "italic" : "normal",
            textDecorationLine: decoration(),
            textAlign: align(),
          }}
        >
          The quick brown fox jumps over the lazy dog, then naps in the sun until the evening breeze
          comes in.
        </Text>
      </View>
      <CaptionRow
        label={pointer ? "Tab in, then ← → and Space" : "Press a mark, then an alignment"}
        note={`${marks().length === 1 ? "1 mark" : `${marks().length} marks`}, ${ALIGNED[align()]}`}
      />
    </Card>
  );
}

function Views() {
  const view = signal<"grid" | "list">("grid");
  const choose = (next: string) => {
    view.set(next as "grid" | "list");
    last.set(`View: ${next}`);
  };
  const grid = () => view() === "grid";
  /** A file: a tile in the grid, a row in the list. */
  const tile = (f: () => (typeof FILES)[number], i: () => number) => (
    <View
      style={
        grid()
          ? {
              flexGrow: 1,
              flexBasis: "28%",
              height: pointer ? 76 : 88,
              padding: 10,
              gap: 4,
              borderRadius: 10,
              borderWidth: 1,
              borderColor: colors.line,
              backgroundColor: colors.muted,
              justifyContent: "flex-end",
            }
          : {
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              height: pointer ? 36 : 48,
              borderTopWidth: i() === 0 ? 0 : 1,
              borderTopColor: colors.line,
            }
      }
    >
      <View
        style={{
          display: terminal ? "none" : "flex",
          ...(grid() ? { position: "absolute", top: 10, left: 10 } : {}),
        }}
      >
        <Icon icon={f().icon} size={grid() ? 18 : 16} tint={colors.mutedForeground} />
      </View>
      <Text
        style={{
          flex: grid() ? undefined : 1,
          fontSize: pointer ? 13 : 15,
          fontWeight: "500",
          color: colors.foreground,
          numberOfLines: 1,
        }}
      >
        {f().name}
      </Text>
      <Text
        style={{
          fontSize: pointer ? 11 : 12,
          color: colors.mutedForeground,
          fontVariant: ["tabular-nums"],
        }}
      >
        {grid() ? f().kind : `${f().kind} · ${f().size}`}
      </Text>
    </View>
  );
  return (
    <Card
      title="View switcher"
      subtitle="The thumb springs to the one shown"
      right={<Badge>{`${FILES.length} items`}</Badge>}
    >
      {/* Two icon-only segments: the component owns the track, the plate and the icons' ink. */}
      <View style={{ flexDirection: "row" }}>
        <Tabs value={view()} onValueChange={choose}>
          <TabsList testID="views">
            <TabsTrigger value="grid" icon={LayoutGrid} accessibilityLabel="Grid view" />
            <TabsTrigger value="list" icon={List} accessibilityLabel="List view" />
          </TabsList>
        </Tabs>
      </View>
      <View
        style={{
          flexDirection: grid() ? "row" : "column",
          flexWrap: grid() ? "wrap" : "nowrap",
          gap: grid() ? (terminal ? 24 : 8) : 0,
        }}
      >
        <Each of={FILES}>{(f, i) => tile(f, i)}</Each>
      </View>
    </Card>
  );
}

function StarToggle(props: {
  label: string;
  on: boolean;
  count: number;
  onChange: (on: boolean) => void;
}) {
  // The toggle's own look: the star fills with its ink while on, the count is its label.
  const o: ToggleLookOptions = { text: true, variant: "tinted", on: () => props.on };
  return (
    <Toggle
      pressed={props.on}
      text
      variant="tinted"
      icon={terminal ? undefined : Star}
      iconFill
      accessibilityLabel={props.label}
      onPressedChange={(pressed) => props.onChange(pressed)}
    >
      {/* A terminal's star is a glyph, filled when on. */}
      <If when={terminal}>
        <Text style={toggleLabel(o)}>{props.on ? "★" : "☆"}</Text>
      </If>
      <Text style={[toggleLabel(o), { fontVariant: ["tabular-nums"] }]}>{props.count}</Text>
    </Toggle>
  );
}

function Favorites() {
  const items = [
    { name: "Q3 report", detail: "Finance · edited 2h ago", stars: 41 },
    { name: "Launch checklist", detail: "Product · edited yesterday", stars: 128 },
    { name: "Design review", detail: "Design · edited Monday", stars: 7 },
  ];
  const starred = signal<string[]>(["Launch checklist"]);
  return (
    <Card
      title="Favorite"
      subtitle="The star fills on the accent's wash when it turns on"
      right={<Badge>{`${starred().length} starred`}</Badge>}
    >
      <View>
        <Each of={items}>
          {(item, i) => {
            const on = () => starred().includes(item().name);
            return (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                  minHeight: pointer ? 44 : 56,
                  borderTopWidth: i() === 0 ? 0 : 1,
                  borderTopColor: colors.line,
                }}
              >
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={{ fontSize: pointer ? 13 : 15, color: colors.foreground }}>
                    {item().name}
                  </Text>
                  <Text style={{ fontSize: pointer ? 12 : 13, color: colors.mutedForeground }}>
                    {item().detail}
                  </Text>
                </View>
                <StarToggle
                  label={`Star ${item().name}`}
                  on={on()}
                  count={item().stars + (on() ? 1 : 0)}
                  onChange={(next) => {
                    starred.set(
                      next
                        ? [...starred(), item().name]
                        : starred().filter((n) => n !== item().name),
                    );
                    last.set(`${item().name}: ${next ? "starred" : "unstarred"}`);
                  }}
                />
              </View>
            );
          }}
        </Each>
      </View>
    </Card>
  );
}

function Sizes() {
  const on = signal<string[]>(["default", "outline-default"]);
  const flip = (key: string, label: string, next: boolean) => {
    on.set(next ? [...on(), key] : on().filter((k) => k !== key));
    last.set(`${label}: ${next ? "on" : "off"}`);
  };
  // This library names its sizes `sm` / `md` / `lg`; the labels stay the gallery's.
  const sizes: { size: ToggleSize; caption: string }[] = [
    { size: "sm", caption: "Small" },
    { size: "md", caption: "Regular" },
    { size: "lg", caption: "Large" },
  ];
  return (
    <Card title="Sizes and looks" subtitle="Bare until pressed, or on a field's edge">
      <View style={{ flexDirection: "row", alignItems: "center", gap: terminal ? 24 : 8 }}>
        <Text style={{ width: 60, fontSize: pointer ? 12 : 13, color: colors.mutedForeground }}>
          Ghost
        </Text>
        <Each of={sizes}>
          {(s) => (
            <Tool
              icon={Star}
              size={s().size}
              short={s().caption}
              label={`${s().caption} star`}
              pressed={on().includes(s().size)}
              onChange={(next) => flip(s().size, `${s().caption} star`, next)}
            />
          )}
        </Each>
      </View>
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          alignItems: "center",
          gap: terminal ? 24 : 8,
        }}
      >
        <Text style={{ width: 60, fontSize: pointer ? 12 : 13, color: colors.mutedForeground }}>
          Outline
        </Text>
        <Each of={sizes}>
          {(s) => (
            <Tool
              variant="outline"
              size={s().size}
              icon={Bell}
              text={s().caption}
              label={`${s().caption} alerts`}
              pressed={on().includes(`outline-${s().size}`)}
              onChange={(next) => flip(`outline-${s().size}`, `${s().caption} alerts`, next)}
            />
          )}
        </Each>
      </View>
    </Card>
  );
}

function Disabled() {
  const locked = signal(false);
  const on = signal<string[]>(["comments"]);
  const tools: { value: string; icon: IconNode; label: string }[] = [
    { value: "notify", icon: Bell, label: "Notify" },
    { value: "share", icon: LinkIcon, label: "Share link" },
    { value: "comments", icon: MessageCircle, label: "Comments" },
  ];
  return (
    <Card
      title="Disabled"
      subtitle="A locked group and a lone toggle"
      right={
        <LabeledToggle label="Lock toolbar" value={locked()} onChange={(v) => locked.set(v)} />
      }
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: terminal ? 24 : 12 }}>
        <ToggleGroup
          disabled={locked()}
          style={track()}
          multiple
          value={on()}
          onValueChange={(next) => {
            const changed = tools.find((t) => next.includes(t.value) !== on().includes(t.value));
            on.set(next);
            if (changed)
              last.set(`${changed.label}: ${next.includes(changed.value) ? "on" : "off"}`);
          }}
        >
          <Each of={tools}>
            {(t) => <Tool value={t().value} icon={t().icon} label={t().label} />}
          </Each>
        </ToggleGroup>
        <Tool
          icon={Pencil}
          text="Edit"
          label="Edit (view only)"
          variant="outline"
          pressed={false}
          disabled
          onChange={() => {}}
        />
      </View>
      <CaptionRow
        label={
          locked()
            ? "Locked: no presses, no focus, dimmed for screen readers"
            : "Lock the toolbar: every toggle in it is disabled"
        }
      />
    </Card>
  );
}

function Last() {
  return (
    <Card title="Last event">
      <LastEvent value={last()} hint="Press a toggle" />
    </Card>
  );
}

export function ToggleDemo() {
  return (
    <DemoPage title="Toggle">
      <Formatting />
      <Views />
      <Favorites />
      <Sizes />
      <Disabled />
      <Last />
    </DemoPage>
  );
}
