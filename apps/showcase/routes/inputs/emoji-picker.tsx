// EmojiPicker: the official gallery's emoji scene (`references/nsh/examples/gallery/demos/EmojiPickerDemo.tsx`)
// with this library's parts — `PickerFrom` opens `EmojiPanel` in a `Popover` anchored on the smile button
// with a pointer (or a bottom `Sheet` on touch), a composer field with the smile button inside it, and a
// message with toggleable reaction chips and a quick-reactions bar.
import { colors, controlHeight, stroke } from "@shadcn-nsh/theme";
import { Smile } from "lucide";
import type { JSX } from "nsh";
import { platform, signal, Text, View } from "nsh";

import { IconButton } from "@/packages/ui/button";
import { ButtonGroup, ButtonGroupSeparator } from "@/packages/ui/button-group";
import { EmojiPanel } from "@/packages/ui/emoji-picker";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/packages/ui/input-group";
import { Popover, PopoverContent, PopoverTrigger } from "@/packages/ui/popover";
import { Sheet, SheetContent } from "@/packages/ui/sheet";
import { Toggle } from "@/packages/ui/toggle";

import { DemoCard, DemoPage } from "../../components/kit";

/** A pointer and a keyboard: the picker pops over its button; a phone opens it in a sheet. */
const pointer = platform.desktop;

/** The most recent first, each once, at most `max`. */
const remember = (list: string[], emoji: string, max = 18) =>
  [emoji, ...list.filter((e) => e !== emoji)].slice(0, max);

/**
 * Where the picker opens from: over its button with a pointer (`Popover` anchored on the trigger),
 * in a bottom `Sheet` on a phone (`EmojiPanel` `fill`ing its width). A choice closes it.
 */
function PickerFrom(props: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: JSX.Element;
  recent: string[];
  onSelect: (e: { emoji: string; base: string }) => void;
  placement?: "top" | "bottom";
}) {
  const choose = (e: { emoji: string; base: string }) => {
    props.onOpenChange(false);
    props.onSelect(e);
  };
  if (pointer) {
    return (
      <Popover open={props.open} onOpenChange={(open) => props.onOpenChange(open)}>
        <PopoverTrigger>{props.trigger}</PopoverTrigger>
        <PopoverContent
          side={props.placement ?? "top"}
          align="start"
          sideOffset={8}
          collisionPadding={8}
          style={{ padding: 0, overflow: "hidden" }}
        >
          <EmojiPanel
            testID="emoji-panel"
            recent={props.recent}
            onSelect={choose}
            onCancel={() => props.onOpenChange(false)}
          />
        </PopoverContent>
      </Popover>
    );
  }
  return (
    <>
      {props.trigger}
      <Sheet open={props.open} onOpenChange={(open) => props.onOpenChange(open)}>
        <SheetContent side="bottom">
          <View style={{ height: 420, marginHorizontal: -16 }}>
            <EmojiPanel testID="emoji-panel" fill recent={props.recent} onSelect={choose} />
          </View>
        </SheetContent>
      </Sheet>
    </>
  );
}

/** The icon button the picker opens from: the theme's own square, filled while it is open. */
function SmileButton(props: { open: boolean; onPress?: () => void; label: string }) {
  return (
    <IconButton
      accessibilityLabel={props.label}
      expanded={props.open}
      onPress={props.onPress}
      icon={Smile}
    />
  );
}

/** A message's field with an emoji button: a choice goes in at the end, and leads the recent ones. */
function Composer() {
  const text = signal("Lunch at the new ramen place? ");
  const open = signal(false);
  const recent = signal<string[]>(["👍", "😂", "❤️", "🎉", "🙏", "🔥"]);
  return (
    <DemoCard
      title="Message composer"
      subtitle={
        pointer
          ? "Tabs, search, skin tones, the name below"
          : "A sheet across the screen, the tabs at its foot"
      }
    >
      <InputGroup style={{ borderRadius: 16, minHeight: pointer ? 40 : 48, flexWrap: "nowrap" }}>
        <InputGroupAddon style={{ paddingStart: 4 }}>
          <PickerFrom
            open={open()}
            onOpenChange={(next) => open.set(next)}
            recent={recent()}
            onSelect={({ emoji, base }) => {
              text.set(text() + emoji);
              recent.set(remember(recent(), base));
            }}
            trigger={
              <SmileButton
                open={open()}
                onPress={pointer ? undefined : () => open.set(true)}
                label="Emoji"
              />
            }
          />
        </InputGroupAddon>
        <InputGroupInput
          value={text()}
          onValueChange={(value) => text.set(value)}
          placeholder="Message"
          accessibilityLabel="Message"
          style={{ paddingStart: 4 }}
        />
      </InputGroup>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Text style={{ flex: 1, fontSize: 12, color: colors.mutedForeground }}>
          {`Recent: ${recent().slice(0, 9).join(" ")}`}
        </Text>
        <Text
          style={{
            fontSize: 12,
            color: colors.mutedForeground,
            fontVariant: ["tabular-nums"],
          }}
        >
          {`${recent().length} kept`}
        </Text>
      </View>
    </DemoCard>
  );
}

/** A reaction on the message: its emoji, how many, whether one is the reader's. */
type Reaction = { emoji: string; count: number; mine: boolean };

/** The quick reactions row: six at most, fewer when the card's width cannot hold them. */
const QUICK_REACTIONS = 6;
const QUICK_INSET = 3;
const QUICK_BORDER = 1;
const QUICK_SEPARATOR = 3 + 3;

/** A message with reactions: the quick ones, and any emoji from the picker. */
function Reactions() {
  const room = signal(0);
  const reactions = signal<Reaction[]>([
    { emoji: "🎉", count: 4, mine: false },
    { emoji: "🚀", count: 2, mine: true },
    { emoji: "👀", count: 1, mine: false },
  ]);
  const recent = signal<string[]>(["👍", "❤️", "😂", "🎉", "🚀", "👀"]);
  const open = signal(false);
  const quick = () => {
    const width = room();
    if (width <= 0) return 0;
    const side = controlHeight.md;
    const chrome = 2 * QUICK_INSET + 2 * QUICK_BORDER + side + stroke.hairline + QUICK_SEPARATOR;
    return Math.max(
      1,
      Math.min(QUICK_REACTIONS, recent().length, Math.floor((width - chrome) / side)),
    );
  };
  const react = (emoji: string) => {
    const found = reactions().find((r) => r.emoji === emoji);
    if (!found) reactions.set([...reactions(), { emoji, count: 1, mine: true }]);
    else
      reactions.set(
        reactions()
          .map((r) =>
            r.emoji === emoji ? { ...r, count: r.count + (r.mine ? -1 : 1), mine: !r.mine } : r,
          )
          .filter((r) => r.count > 0),
      );
  };
  return (
    <DemoCard
      testID="emoji-reactions-card"
      title="Reactions"
      subtitle="Recent ones first; any other from the picker"
    >
      <View style={{ gap: 10 }}>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <View
            class="items-center justify-center rounded-full"
            style={{ width: 32, height: 32, backgroundColor: colors.secondary }}
          >
            <Text style={{ fontSize: 13, fontWeight: "600", color: colors.mutedForeground }}>
              MC
            </Text>
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={{ fontSize: 13, fontWeight: "600", color: colors.foreground }}>
              Mira Chen{" "}
              <Text style={{ fontWeight: "400", color: colors.mutedForeground }}>· 10:42</Text>
            </Text>
            <Text style={{ fontSize: pointer ? 14 : 15, color: colors.foreground, lineHeight: 20 }}>
              The emoji picker is in: search, skin tones, every group, on every platform.
            </Text>
          </View>
        </View>
        <View
          testID="emoji-reaction-chips"
          style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, paddingLeft: 42 }}
        >
          <Each of={reactions()} key={(r) => r.emoji}>
            {(r) => (
              <Toggle
                variant="tinted"
                text
                pressed={r().mine}
                onPressedChange={() => react(r().emoji)}
                accessibilityLabel={`${r().emoji} ${r().count}`}
                class="h-[26px] rounded-full px-2"
              >
                <Text style={{ fontSize: 14 }}>
                  {r().emoji}{" "}
                  <Text style={{ fontSize: 12, fontWeight: "600", fontVariant: ["tabular-nums"] }}>
                    {r().count}
                  </Text>
                </Text>
              </Toggle>
            )}
          </Each>
        </View>
        {/*
          One grid: the emoji cells are an `IconButton`'s own size (`md`), the smile takes the same,
          and the row centers them. A group's layout is the look's `style`, so its centering, sizes
          and the separator's margin are given as `style`; a `class` would be left unread.
        */}
        <View
          testID="emoji-quick-reactions-row"
          style={{ marginLeft: 42 }}
          onLayout={({ bounds }) => room.set(bounds.size.width)}
        >
          <ButtonGroup
            testID="emoji-quick-reactions"
            class="border-border bg-card rounded-full border"
            style={{ padding: QUICK_INSET, alignItems: "center" }}
          >
            <Each of={recent().slice(0, quick())} key={(emoji) => emoji}>
              {(emoji) => (
                <IconButton
                  variant="ghost"
                  accessibilityLabel={`React ${emoji()}`}
                  onPress={() => react(emoji())}
                >
                  <Text style={{ fontSize: pointer ? 18 : 22 }}>{emoji()}</Text>
                </IconButton>
              )}
            </Each>
            <ButtonGroupSeparator
              orientation="vertical"
              style={{ marginStart: 3, marginEnd: 3, height: 18, alignSelf: "center" }}
            />
            <PickerFrom
              open={open()}
              onOpenChange={(next) => open.set(next)}
              placement="bottom"
              recent={recent()}
              onSelect={({ base }) => {
                react(base);
                recent.set(remember(recent(), base));
              }}
              trigger={
                <SmileButton
                  open={open()}
                  onPress={pointer ? undefined : () => open.set(true)}
                  label="More reactions"
                />
              }
            />
          </ButtonGroup>
        </View>
      </View>
    </DemoCard>
  );
}

/** `EmojiPicker` as a chat app has it: in a composer and for reactions. */
export function EmojiPickerDemo() {
  return (
    <DemoPage title="EmojiPicker">
      <Composer />
      <Reactions />
    </DemoPage>
  );
}
