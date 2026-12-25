// Button: NSH Gallery's scene
// with this library's parts, card by card in its order — the kinds and a link that opens outside the
// app, every variant of the three buttons and the groups they join into (this library's own cards), a
// split button with a menu
// (busy, then done), work that takes a while (a spinner, an upload's progress
// fill), icon buttons named to a screen reader (the favorite also showing its shortcut), a hold to
// confirm, copy buttons, the sizes, a button disabled with its reason, and the last event.
// `nsh/base`'s Button owns the press, the disabled state, the focus and the role; the library's
// `Button` and `IconButton` wear the themes' looks. `FillButton` is the scene's own: a raised
// `Button` with a run of color filling it. The upstream's sounds are not played.

import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowUp,
  Check,
  ChevronDown,
  Copy,
  Download,
  GitMerge,
  type IconNode,
  Link as LinkIcon,
  Lock,
  PanelLeft,
  Play,
  Plus,
  Search,
  Share,
  Star,
  Trash,
} from "lucide";
import {
  type AnimatedValue,
  Clipboard,
  createAnimatedValue,
  Easing,
  effect,
  keymap,
  LayoutAnimation,
  openUrl,
  platform,
  reduceMotion,
  type Signal,
  signal,
  Text,
  View,
} from "nsh";

import { Badge } from "@/components/ui/badge";
import {
  Button,
  buttonLabel,
  buttonLook,
  type ButtonVariant,
  IconButton,
  type IconButtonVariant,
  RoundButton,
  type RoundButtonVariant,
} from "@/components/ui/button";
import {
  ButtonGroup,
  buttonGroupItem,
  ButtonGroupSeparator,
  ButtonGroupText,
} from "@/components/ui/button-group";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Link } from "@/components/ui/link";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { Spinner, type SpinnerSize } from "@/components/ui/spinner";
import { tooltipBubble } from "@/components/ui/tooltip";
import { Icon } from "@/lib/ui/icons";
import {
  alpha,
  animate,
  colors,
  controlHeight,
  font,
  iconSize,
  motion,
  terminal,
  tints,
} from "@/lib/ui/theme";

import { LastEvent } from "../../components/actions";
import { DemoPage, DemoRow, timers } from "../../components/kit";
import { CaptionRow, LabeledToggle } from "../../components/navigation";
import { Card } from "../../components/platform";
import { SystemNote, ThemedSwitch } from "../../components/system-controls";

const pointer = platform.desktop;
const SPINNER_SIZES: SpinnerSize[] = ["sm", "md", "lg"];

/** Every variant of the three buttons, in the Variants card's order. */
const BUTTON_VARIANTS: ButtonVariant[] = [
  "default",
  "secondary",
  "outline",
  "ghost",
  "destructive",
];
const ICON_BUTTON_VARIANTS: IconButtonVariant[] = ["secondary", "outline", "ghost", "destructive"];
const ROUND_BUTTON_VARIANTS: RoundButtonVariant[] = ["default", "secondary"];

/** The next commit's frames ease to their new sizes (a label growing or shrinking), unless motion is reduced. */
const resize = () => {
  if (!reduceMotion())
    LayoutAnimation.configureNext({
      duration: 220,
      update: { type: "spring", springDamping: 0.85 },
    });
};

/**
 * A scale at rest at 1 that bounces a little past it each time `key` changes, so what changed
 * pops; still with reduced motion.
 */
function popOn(key: () => unknown): AnimatedValue {
  const s = createAnimatedValue(1);
  let shown = key();
  effect(() => {
    const next = key();
    if (next === shown) return;
    shown = next;
    if (reduceMotion()) return;
    s.set(1.08);
    void animate(s, 1, motion.base);
  });
  return s;
}

/**
 * An icon button whose glyph carries its name to a screen reader, and a tooltip only where the glyph
 * leaves something unsaid: a hidden shortcut (`shortcut`), or a state a glyph cannot carry (`tip`).
 */
function Tool(props: {
  icon: IconNode;
  label: string;
  shortcut?: string;
  tip?: boolean;
  variant?: "ghost" | "secondary" | "destructive";
  onPress: () => void;
}) {
  const bubble =
    props.shortcut || props.tip
      ? tooltipBubble(props.label, { shortcut: props.shortcut })
      : undefined;
  return (
    <IconButton
      accessibilityLabel={props.label}
      variant={props.variant}
      tooltip={bubble}
      onPress={props.onPress}
      icon={props.icon}
    />
  );
}

/**
 * A raised button with a run of `tone` filling it from the leading edge as `fill` goes from 0 to 1
 * (an upload's progress, a held press). `Button` lays its content out inside its padding, so the
 * run would start short of the edge: this is the app's own button on `buttonLook`, the fill a
 * direct child it clips, and the label on top.
 */
function FillButton(props: {
  label: string;
  icon?: IconNode;
  busy?: boolean;
  fill: AnimatedValue;
  tone: string;
  tint?: string;
  testID?: string;
  onPress?: () => void;
  onPressDown?: () => void;
  onPressUp?: () => void;
}) {
  const tint = () => props.tint ?? colors.foreground;
  return (
    <View
      testID={props.testID}
      role="button"
      accessibilityLabel={props.label}
      accessibilityState={{ busy: !!props.busy, disabled: !!props.busy }}
      onPress={props.busy ? undefined : props.onPress}
      onPressDown={props.onPressDown}
      onPressUp={props.onPressUp}
      {...buttonLook("secondary", {
        disabled: () => props.busy,
        style: { alignSelf: "flex-start", overflow: "hidden" },
      })}
    >
      <View
        style={{
          pointerEvents: "none",
          position: "absolute",
          top: 0,
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: props.tone,
          transformOrigin: "left",
          transform: [{ scaleX: props.fill }],
        }}
      />
      <If when={props.busy}>
        <Spinner size="sm" tint={tint()} />
      </If>
      <If when={props.icon && !props.busy}>
        <Icon icon={props.icon!} size={iconSize.md} tint={tint()} />
      </If>
      <Text
        style={[
          buttonLabel(),
          props.tint ? { color: props.tint } : null,
          { fontVariant: ["tabular-nums"] },
        ]}
      >
        {props.label}
      </Text>
    </View>
  );
}

type Strategy = { value: "merge" | "squash" | "rebase"; label: string; note: string; done: string };

const strategies: Strategy[] = [
  {
    value: "merge",
    label: "Merge",
    note: "Every commit joins main with a merge commit",
    done: "Merged",
  },
  {
    value: "squash",
    label: "Squash and merge",
    note: "The 12 commits become one on main",
    done: "Squashed",
  },
  {
    value: "rebase",
    label: "Rebase and merge",
    note: "The commits are replayed on top of main",
    done: "Rebased",
  },
];

const wrap = { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 } as const;
const small = pointer ? 13 : 15;

function Kinds(props: Ctx) {
  const { last } = props;
  return (
    <Card title="Kinds" subtitle="One main action; the others quieter">
      <View style={wrap}>
        <Button onPress={() => last.set("pressed Save")}>Save</Button>
        <Button variant="secondary" onPress={() => last.set("pressed Duplicate")}>
          Duplicate
        </Button>
        <Button variant="ghost" onPress={() => last.set("pressed Cancel")}>
          Cancel
        </Button>
        <Button variant="destructive" onPress={() => last.set("pressed Delete")}>
          Delete
        </Button>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        <Text style={{ fontSize: small, color: colors.mutedForeground }}>
          A link opens a resource outside the app:
        </Text>
        <Link
          href="https://nsh.dev/docs/design-guides"
          accessibilityLabel="Button guidelines"
          icon
          onOpen={({ href }: { href: string }) =>
            void openUrl(href).then(({ opened }) =>
              last.set(opened ? "opened the guidelines" : "No app opens links"),
            )
          }
        >
          Guidelines
        </Link>
      </View>
      <CaptionRow
        label={
          pointer
            ? "Hover, press and Tab to each: one focus ring for every control"
            : "Press each: it sinks under the finger"
        }
      />
    </Card>
  );
}

/** The name of a row of the Variants card, in a column of its own. */
function VariantName(props: { children: string }) {
  return (
    <Text style={{ width: 84, fontSize: pointer ? 12 : 13, color: colors.mutedForeground }}>
      {props.children}
    </Text>
  );
}

function Variants(props: Ctx) {
  const { last } = props;
  return (
    <Card title="Variants" subtitle="Every variant: resting, with an icon, disabled">
      <Each of={BUTTON_VARIANTS}>
        {(variant) => (
          <View style={wrap}>
            <VariantName>{variant()}</VariantName>
            <Button
              variant={variant()}
              accessibilityLabel={`Button ${variant()}`}
              onPress={() => last.set(`pressed ${variant()}`)}
            >
              Button
            </Button>
            <Button
              variant={variant()}
              icon={variant() === "destructive" ? Trash : Plus}
              accessibilityLabel={`Button ${variant()} with an icon`}
              onPress={() => last.set(`pressed ${variant()} with an icon`)}
            >
              Icon
            </Button>
            <Button
              variant={variant()}
              disabled
              accessibilityLabel={`Button ${variant()} disabled`}
            >
              Disabled
            </Button>
          </View>
        )}
      </Each>
      <View style={wrap}>
        <VariantName>IconButton</VariantName>
        <Each of={ICON_BUTTON_VARIANTS}>
          {(variant) => (
            <IconButton
              variant={variant()}
              icon={variant() === "destructive" ? Trash : Search}
              accessibilityLabel={`Icon button ${variant()}`}
              onPress={() => last.set(`pressed icon button ${variant()}`)}
            />
          )}
        </Each>
      </View>
      <View style={wrap}>
        <VariantName>RoundButton</VariantName>
        <Each of={ROUND_BUTTON_VARIANTS}>
          {(variant) => (
            <RoundButton
              variant={variant()}
              icon={Play}
              accessibilityLabel={`Round button ${variant()}`}
              onPress={() => last.set(`pressed round button ${variant()}`)}
            />
          )}
        </Each>
      </View>
    </Card>
  );
}

function Groups(props: Ctx) {
  const { last } = props;
  const press = (name: string) => () => last.set(`pressed ${name}`);
  return (
    <Card title="Button group" subtitle="Buttons that do one job, joined into one control">
      <View style={wrap}>
        <VariantName>outline</VariantName>
        <ButtonGroup accessibilityLabel="Mail actions">
          <Button variant="outline" onPress={press("Reply")} {...buttonGroupItem("first")}>
            Reply
          </Button>
          <Button variant="outline" onPress={press("Forward")} {...buttonGroupItem("middle")}>
            Forward
          </Button>
          <Button variant="outline" onPress={press("Snooze")} {...buttonGroupItem("last")}>
            Snooze
          </Button>
        </ButtonGroup>
      </View>
      <View style={wrap}>
        <VariantName>secondary</VariantName>
        <ButtonGroup accessibilityLabel="Clipboard">
          <Button variant="secondary" onPress={press("Cut")} {...buttonGroupItem("first")}>
            Cut
          </Button>
          <ButtonGroupSeparator />
          <Button variant="secondary" onPress={press("Copy")} {...buttonGroupItem("middle")}>
            Copy
          </Button>
          <ButtonGroupSeparator />
          <Button variant="secondary" onPress={press("Paste")} {...buttonGroupItem("last")}>
            Paste
          </Button>
        </ButtonGroup>
      </View>
      <View style={wrap}>
        <VariantName>icons</VariantName>
        <ButtonGroup accessibilityLabel="Text alignment">
          <IconButton
            variant="outline"
            icon={AlignLeft}
            accessibilityLabel="Align left"
            onPress={press("Align left")}
            {...buttonGroupItem("first")}
          />
          <IconButton
            variant="outline"
            icon={AlignCenter}
            accessibilityLabel="Align center"
            onPress={press("Align center")}
            {...buttonGroupItem("middle")}
          />
          <IconButton
            variant="outline"
            icon={AlignRight}
            accessibilityLabel="Align right"
            onPress={press("Align right")}
            {...buttonGroupItem("last")}
          />
        </ButtonGroup>
      </View>
      <View style={wrap}>
        <VariantName>with text</VariantName>
        <ButtonGroup accessibilityLabel="Branch">
          <ButtonGroupText {...buttonGroupItem("first")}>main</ButtonGroupText>
          <Button variant="outline" onPress={press("Switch branch")} {...buttonGroupItem("last")}>
            Switch
          </Button>
        </ButtonGroup>
      </View>
      <View style={wrap}>
        <VariantName>vertical</VariantName>
        <ButtonGroup orientation="vertical" accessibilityLabel="File actions">
          <Button variant="outline" onPress={press("Rename")} {...buttonGroupItem("first")}>
            Rename
          </Button>
          <Button variant="outline" onPress={press("Share")} {...buttonGroupItem("middle")}>
            Share
          </Button>
          <Button variant="outline" onPress={press("Move")} {...buttonGroupItem("last")}>
            Move to folder
          </Button>
        </ButtonGroup>
      </View>
    </Card>
  );
}

function Split(props: Ctx) {
  const { last, after } = props;
  const strategy = signal<Strategy>(strategies[1]);
  const state = signal<"idle" | "busy" | "done">("idle");
  const open = signal(false);
  const merge = () => {
    if (state() !== "idle") return;
    resize();
    state.set("busy");
    last.set(`${strategy().label}: started`);
    after(1200, () => {
      resize();
      state.set("done");
      last.set(`${strategy().label}: done`);
    });
  };
  const label = () =>
    state() === "busy" ? "Merging…" : state() === "done" ? strategy().done : strategy().label;
  const done = () => state() === "done";
  // Done, the pair steps back to `secondary`; the badge carries the success tone.
  const variant = () => (done() ? "secondary" : "default");
  const ink = () => (done() ? colors.foreground : colors.primaryForeground);
  // Done is a result, not an unavailable action: the pair keeps its full strength (the halves
  // stay disabled for a reader) instead of the theme's disabled dimming.
  const doneDim = () => (done() ? { opacity: 1 } : undefined);
  return (
    <Card
      title="Split button"
      subtitle="The main action, its variants in a menu"
      right={<Badge tone={done() ? "success" : "neutral"}>{done() ? "Merged" : "Open"}</Badge>}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <ButtonGroup>
          <Button
            testID="merge"
            variant={variant()}
            icon={done() ? Check : GitMerge}
            pending={state() === "busy"}
            onPress={merge}
            disabled={done()}
            class={buttonGroupItem("first").class}
            style={buttonGroupItem("first").style}
            disabledStyle={doneDim()}
          >
            {label()}
          </Button>
          <ButtonGroupSeparator />
          <Menu open={open()} onOpenChange={(o) => open.set(o)}>
            <MenuTrigger>
              <Button
                variant={variant()}
                accessibilityLabel="Merge options"
                class={buttonGroupItem("last").class}
                expanded={open()}
                disabled={state() !== "idle"}
                disabledStyle={doneDim()}
                style={[
                  buttonGroupItem("last").style,
                  // On a touch screen the half is square: a capsule's end needs the height in width.
                  terminal
                    ? null
                    : { width: pointer ? 26 : controlHeight.md, paddingHorizontal: 0 },
                ]}
              >
                <View
                  style={{
                    alignSelf: "stretch",
                    flexGrow: 1,
                    alignItems: "center",
                    justifyContent: "center",
                    transform: [{ rotate: open() ? "180deg" : "0deg" }],
                    transitionProperty: "transform",
                    transitionDuration: reduceMotion() ? 0 : 180,
                  }}
                >
                  <Icon icon={ChevronDown} size={pointer ? 12 : 14} tint={ink()} weight={2} />
                </View>
              </Button>
            </MenuTrigger>
            <MenuContent align="end" sideOffset={6} collisionPadding={8} minWidth={260}>
              <Each of={strategies}>
                {(s) => (
                  <MenuItem
                    onSelect={() => {
                      resize();
                      strategy.set(s());
                      last.set(`chose ${s().label}`);
                    }}
                  >
                    <View style={{ flexGrow: 1, flexShrink: 1, gap: 2 }}>
                      <Text style={{ fontSize: font.size("body"), color: colors.foreground }}>
                        {s().label}
                      </Text>
                      <Text
                        style={{ fontSize: font.size("detail"), color: colors.mutedForeground }}
                      >
                        {s().note}
                      </Text>
                    </View>
                    {/* The check at the trailing edge, as every menu's. */}
                    <View style={{ width: 16, alignItems: "center" }}>
                      <If when={strategy().value === s().value}>
                        <Icon icon={Check} size={14} tint={colors.primaryInk} weight={2} />
                      </If>
                    </View>
                  </MenuItem>
                )}
              </Each>
            </MenuContent>
          </Menu>
        </ButtonGroup>
        <If when={state() === "done"}>
          <Button
            variant="ghost"
            onPress={() => {
              resize();
              state.set("idle");
              last.set("reopened");
            }}
          >
            Reopen
          </Button>
        </If>
      </View>
      <CaptionRow label={strategy().note} />
    </Card>
  );
}

function Loading(props: Ctx) {
  const { last, after } = props;
  const save = signal<"idle" | "busy" | "done">("idle");
  const progress = signal<number | null>(null);
  const fill = createAnimatedValue(0);
  const doneUpload = signal(false);
  effect(() => {
    const p = progress();
    if (p === null) return;
    if (reduceMotion()) fill.set(p);
    else void fill.timing(p, { duration: 180, easing: Easing.out(Easing.cubic) });
  });
  const runSave = async () => {
    if (save() !== "idle") return;
    save.set("busy");
    last.set("Save: started");
    await new Promise((resolve) => setTimeout(resolve, 1200));
    save.set("done");
    last.set("Save: done");
    after(1800, () => save.set("idle"));
  };
  const runUpload = () => {
    if (progress() !== null) return;
    resize();
    doneUpload.set(false);
    progress.set(0);
    last.set("Upload: started");
    const step = () => {
      const next = Math.min(1, (progress() ?? 0) + 0.12 + (((progress() ?? 0) * 7919) % 0.08));
      progress.set(next);
      if (next < 1) after(160, step);
      else
        after(300, () => {
          resize();
          progress.set(null);
          fill.set(0);
          doneUpload.set(true);
          last.set("Upload: done");
        });
    };
    after(160, step);
  };
  return (
    <Card
      title="Work that takes a while"
      subtitle="One press while it runs; the result on the button"
    >
      <View style={wrap}>
        <Button icon={save() === "done" ? Check : undefined} onPress={runSave}>
          {save() === "busy" ? "Saving…" : save() === "done" ? "Saved" : "Save changes"}
        </Button>
        <FillButton
          testID="upload"
          label={
            progress() !== null
              ? `Uploading ${Math.round((progress() ?? 0) * 100)}%`
              : doneUpload()
                ? "Uploaded"
                : "Upload photos"
          }
          icon={doneUpload() ? Check : ArrowUp}
          busy={progress() !== null}
          fill={fill}
          tone={tints.primary}
          onPress={runUpload}
        />
      </View>
      <CaptionRow
        label="A spinner while waiting, a progress fill when the amount is known"
        note={save() === "busy" || progress() !== null ? "Working…" : "Ready"}
      />
    </Card>
  );
}

function Icons(props: Ctx) {
  const { last } = props;
  const star = () => last.set("added to favorites");
  // The shortcut the tooltip shows works too.
  keymap.bind("mod+alt+f", star);
  const key = pointer ? keymap.label("mod+alt+f") : undefined;
  return (
    <Card
      title="Icon buttons"
      subtitle={
        pointer
          ? "The favorite shows its shortcut; the rest are named to a reader"
          : "Each has a name for screen readers"
      }
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text
            style={{ fontSize: pointer ? 14 : 16, fontWeight: "600", color: colors.foreground }}
          >
            Harbor at dawn.jpg
          </Text>
          <Text
            style={{
              fontSize: pointer ? 12 : 13,
              color: colors.mutedForeground,
              fontVariant: ["tabular-nums"],
            }}
          >
            4032 × 3024 · 3.2 MB
          </Text>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: pointer ? 2 : 4 }}>
          <Tool icon={Star} label="Favorite" shortcut={key} tip onPress={star} />
          <Tool icon={Share} label="Share…" onPress={() => last.set("pressed Share")} />
          <Tool icon={Download} label="Download" onPress={() => last.set("pressed Download")} />
          <Tool
            icon={Trash}
            label="Move to the trash"
            variant="destructive"
            onPress={() => last.set("pressed Move to the trash")}
          />
        </View>
      </View>
      <View style={wrap}>
        <Tool
          icon={Plus}
          label="New file"
          variant="secondary"
          onPress={() => last.set("pressed New file")}
        />
        <Tool
          icon={Search}
          label="Search"
          variant="secondary"
          onPress={() => last.set("pressed Search")}
        />
        <Tool
          icon={PanelLeft}
          label="Sidebar"
          variant="secondary"
          tip
          onPress={() => last.set("pressed Sidebar")}
        />
        <View style={{ flex: 1 }} />
        <Button variant="secondary" icon={Play} onPress={() => last.set("pressed Play")}>
          Play
        </Button>
      </View>
    </Card>
  );
}

function Hold(props: Ctx) {
  const { last, after } = props;
  const HOLD = 1200;
  const fill = createAnimatedValue(0);
  const state = signal<"idle" | "holding" | "done">("idle");
  const nudge = signal(false);
  const pop = popOn(() => state() === "done");
  // The wait is the scene's: `nsh/base`'s Button takes no long press (that is a view prop), so
  // pressing down starts it, letting go early cancels it, and it fires while the button is held.
  const holding = signal(0);
  const startHold = () => {
    const token = holding() + 1;
    holding.set(token);
    state.set("holding");
    void fill.timing(1, { duration: HOLD, easing: Easing.linear });
    after(HOLD, () => {
      if (token !== holding()) return;
      resize();
      state.set("done");
      fill.set(0);
      nudge.set(false);
      last.set("deleted Q3 roadmap");
    });
  };
  const releaseHold = () => {
    holding.set(holding() + 1);
    if (state() === "done") return;
    state.set("idle");
    void animate(fill, 0, motion.fast);
  };
  return (
    <Card title="Hold to confirm" subtitle="A destructive action that cannot be undone">
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text
            style={{ fontSize: pointer ? 14 : 16, fontWeight: "600", color: colors.foreground }}
          >
            Delete “Q3 roadmap”
          </Text>
          <Text style={{ fontSize: pointer ? 12 : 13, color: colors.mutedForeground }}>
            Its 48 cards and their comments go with it.
          </Text>
        </View>
        <If
          when={state() !== "done"}
          else={
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                transform: [{ scale: pop }],
              }}
            >
              <Icon icon={Check} size={iconSize.md} tint={colors.destructive} />
              <Text style={{ fontSize: small, fontWeight: "500", color: colors.destructive }}>
                Deleted
              </Text>
              <Button
                variant="ghost"
                size="sm"
                onPress={() => {
                  resize();
                  state.set("idle");
                  last.set("restored Q3 roadmap");
                }}
              >
                Restore
              </Button>
            </View>
          }
        >
          <FillButton
            testID="hold"
            label={state() === "holding" ? "Keep holding" : "Hold to delete"}
            icon={Trash}
            fill={fill}
            tone={alpha(colors.destructive, 0.28)}
            tint={colors.destructive}
            onPressDown={startHold}
            onPressUp={releaseHold}
            onPress={() => {
              // Let go early: say how it works.
              if (state() === "done") return;
              resize();
              nudge.set(true);
              after(2400, () => nudge.set(false));
            }}
          />
        </If>
      </View>
      <If when={nudge()}>
        <Text style={{ fontSize: pointer ? 12 : 13, color: colors.destructive }}>
          Hold the button for a second to delete.
        </Text>
      </If>
    </Card>
  );
}

function CopyCard(props: Ctx) {
  const { last, after } = props;
  const copied = signal<string | null>(null);
  const copy = (what: string, text: string) => {
    void Clipboard.writeText(text);
    copied.set(what);
    last.set(`copied ${what}`);
    after(1600, () => copied() === what && copied.set(null));
  };
  const line = (entry: { what: string; label: string; text: string }) => (
    <InputGroup>
      <InputGroupInput
        readOnly
        value={entry.text}
        accessibilityLabel={entry.label}
        style={{ fontFamily: font.mono }}
      />
      <InputGroupAddon align="inline-end">
        <IconButton
          accessibilityLabel={copied() === entry.what ? "Copied" : `Copy the ${entry.what}`}
          icon={copied() === entry.what ? Check : Copy}
          onPress={() => copy(entry.what, entry.text)}
        />
      </InputGroupAddon>
    </InputGroup>
  );
  return (
    <Card title="Copy" subtitle="The icon turns into a check for a moment">
      {line({ what: "command", label: "The init command", text: "nsh init my-app --template ts" })}
      {line({ what: "key", label: "The join key", text: "pk_live_51Hx…9fQ2" })}
      <Button
        variant="secondary"
        icon={copied() === "link" ? Check : LinkIcon}
        onPress={() => copy("link", "https://nsh.dev/join/7f3a")}
      >
        {copied() === "link" ? "Copied" : "Copy invite link"}
      </Button>
    </Card>
  );
}

function Sizes(props: Ctx) {
  const { last } = props;
  const sizes: { size: "sm" | "md" | "lg"; label: string }[] = [
    { size: "sm", label: "Small" },
    { size: "md", label: "Regular" },
    { size: "lg", label: "Large" },
  ];
  return (
    <Card
      title="Sizes"
      subtitle={pointer ? "24, 28 and 34 points tall" : "36, 40 and 48 points tall"}
    >
      <Each of={sizes}>
        {(s) => (
          <View style={wrap}>
            <Text style={{ width: 64, fontSize: pointer ? 12 : 13, color: colors.mutedForeground }}>
              {s().label}
            </Text>
            <Button size={s().size} onPress={() => last.set(`pressed ${s().label} Continue`)}>
              Continue
            </Button>
            <Button
              size={s().size}
              variant="secondary"
              icon={Plus}
              onPress={() => last.set(`pressed ${s().label} Add`)}
            >
              Add
            </Button>
            <Button
              size={s().size}
              variant="ghost"
              onPress={() => last.set(`pressed ${s().label} Skip`)}
            >
              Skip
            </Button>
          </View>
        )}
      </Each>
    </Card>
  );
}

function Disabled(props: Ctx) {
  const { last, after } = props;
  const title = signal(false);
  const terms = signal(false);
  const off = signal(false);
  const reason = () =>
    !title() ? "Add a title first" : !terms() ? "Accept the terms to publish" : null;
  const published = signal(false);
  const row = (text: string, value: () => boolean, set: (v: boolean) => void) => (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        minHeight: pointer ? 32 : 44,
      }}
    >
      <Text style={{ flex: 1, fontSize: small, color: colors.foreground }}>{text}</Text>
      <ThemedSwitch
        accessibilityLabel={text}
        checked={value()}
        onCheckedChange={(checked) => {
          resize();
          set(checked);
        }}
      />
    </View>
  );
  return (
    <Card
      title="Disabled, with its reason"
      subtitle="Say what to do, next to the button"
      right={<LabeledToggle label="Disable all" value={off()} onChange={(v) => off.set(v)} />}
    >
      <View style={{ gap: 2 }}>
        {row("The post has a title", title, (v) => title.set(v))}
        {row("I accept the terms", terms, (v) => terms.set(v))}
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
        <Button
          icon={published() ? Check : undefined}
          disabled={off() || !!reason() || published()}
          onPress={() => {
            published.set(true);
            last.set("published");
            after(2000, () => published.set(false));
          }}
        >
          {published() ? "Published" : "Publish"}
        </Button>
        <Button variant="secondary" disabled={off()} onPress={() => last.set("pressed Archive")}>
          Archive
        </Button>
        <If when={reason()}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Icon icon={Lock} size={pointer ? 12 : 14} tint={colors.mutedForeground} />
            <Text style={{ fontSize: pointer ? 12 : 13, color: colors.mutedForeground }}>
              {reason()}
            </Text>
          </View>
        </If>
      </View>
      <CaptionRow label="A disabled button takes no press, no hover and no focus" />
    </Card>
  );
}

function SpinnerSizes() {
  return (
    <Card title="Sizes" subtitle="Spinner rings at each icon tier">
      <DemoRow>
        <Each of={SPINNER_SIZES}>
          {(size) => (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <Spinner size={size()} tint={colors.primary} />
              <Text style={{ fontSize: pointer ? 12 : 13, color: colors.mutedForeground }}>
                {size()}
              </Text>
            </View>
          )}
        </Each>
      </DemoRow>
    </Card>
  );
}

type Ctx = { last: Signal<string>; after: ReturnType<typeof timers> };

/**
 * Button: the kinds a decision area uses and their sizes, icon buttons named to a screen reader (a
 * favorite showing its shortcut), buttons joined into groups, a split button with a menu, work that
 * takes a while (a spinner, a progress fill, a check when done), a copy button, a destructive action
 * held to confirm, and a button disabled with its reason shown.
 */
export function ButtonDemo() {
  const ctx: Ctx = { last: signal("—"), after: timers() };
  return (
    <DemoPage title="Button">
      <SystemNote />
      <Kinds {...ctx} />
      <Variants {...ctx} />
      <Groups {...ctx} />
      <Split {...ctx} />
      <Loading {...ctx} />
      <SpinnerSizes />
      <Icons {...ctx} />
      <Hold {...ctx} />
      <CopyCard {...ctx} />
      <If when={!terminal}>
        <Sizes {...ctx} />
      </If>
      <Disabled {...ctx} />
      <Card title="Last event">
        <LastEvent value={ctx.last()} hint="Press a button" />
      </Card>
    </DemoPage>
  );
}
