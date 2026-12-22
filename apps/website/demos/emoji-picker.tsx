// The emoji picker's scenes with this library's parts: the panel on its own (342 points wide, or
// the card's width when the card is narrower), a composer whose smile opens the panel in a popover
// and puts the choice at the end of the message, and a message with quick reactions and a picker
// that adds one. The inspector says what is typed, what was chosen and who reacted.
import { Plus, Smile } from "lucide";
import { signal, Text, View } from "nsh";

import { Bubble, BubbleContent } from "@/packages/ui/bubble";
import { IconButton } from "@/packages/ui/button";
import { ButtonGroup, ButtonGroupSeparator } from "@/packages/ui/button-group";
import { EmojiPanel } from "@/packages/ui/emoji-picker";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/packages/ui/input-group";
import { Message, MessageAvatar, MessageContent } from "@/packages/ui/message";
import { Popover, PopoverContent, PopoverTrigger } from "@/packages/ui/popover";
import { Toggle } from "@/packages/ui/toggle";

import { runDemo } from "./demo-entry";
import { DemoCard, DemoPage, DemoSection } from "./kit";
import { sectionSurface } from "./look";
import { desktop, Log, Panel, Split, ui } from "./stage";

/** What is typed in the composer, and in the message the panel under inspection appends to. */
const message = signal("Lunch at the new ramen place? ");

const draft = signal("");

const recent = signal<string[]>(["👍", "😂", "❤️", "🎉", "🙏", "🔥"]);

const events = signal<string[]>([]);

const log = (line: string) => events.set([line, ...events()].slice(0, 4));

/** Most recent first, kept to 18: a choice leads the recents and the tab that holds it. */
const remember = (list: string[], emoji: string) =>
  [emoji, ...list.filter((e) => e !== emoji)].slice(0, 18);

/** One reaction on the message: how many, and whether one of them is yours. */
type Reaction = { emoji: string; count: number; mine: boolean };

const reactions = signal<Reaction[]>([
  { emoji: "🎉", count: 4, mine: false },
  { emoji: "🚀", count: 2, mine: true },
  { emoji: "👀", count: 1, mine: false },
]);

const quick = ["👍", "❤️", "😂", "🎉", "👀", "🙏"];

/** Which popover is open: the composer's smile (`draft`), or the reaction row's `reactions`. */
const picking = signal<"draft" | "reactions" | null>(null);

function App() {
  const choose = (emoji: string, base: string) => {
    message.set(message() + emoji);
    recent.set(remember(recent(), base));
    log(`onSelect({ emoji: "${emoji}", base: "${base}" })`);
  };

  const put = (emoji: string, base: string) => {
    draft.set(draft() + emoji);
    recent.set(remember(recent(), base));
    log(`picked ${emoji}`);
  };

  /** Yours toggles: a new emoji starts at one, yours again takes it back off. */
  const react = (base: string) => {
    reactions.update((list) => {
      const found = list.find((r) => r.emoji === base);
      if (!found) return [...list, { emoji: base, count: 1, mine: true }];
      return list.flatMap((r) => {
        if (r.emoji !== base) return [r];
        if (r.mine) return r.count > 1 ? [{ ...r, count: r.count - 1, mine: false }] : [];
        return [{ ...r, count: r.count + 1, mine: true }];
      });
    });
    log(`react("${base}")`);
  };

  const dismiss = () => {
    picking.set(null);
    log("onCancel()");
  };

  const panel = (onSelect: (event: { emoji: string; base: string }) => void) => (
    <EmojiPanel
      class={desktop ? "h-[392px] w-full" : "h-[360px] w-full"}
      recent={recent()}
      onSelect={(event) => {
        onSelect(event);
        picking.set(null);
      }}
      onCancel={dismiss}
    />
  );

  return (
    <DemoPage title="Emoji picker">
      <Text style={{ color: ui().muted }}>
        {desktop
          ? "Type to search, the arrows to move, Return to choose; a tab scrolls to its group"
          : "Search, or tap a tab to scroll to its group; tap an emoji to choose it"}
      </Text>
      <Split
        gap={14}
        inspector={
          <>
            <Panel title="message">
              <Text style={{ fontSize: 14, color: ui().text }}>{message()}</Text>
            </Panel>
            <Log title="events" lines={events()} minHeight={92} />
          </>
        }
      >
        <DemoCard>
          <DemoSection title="The panel" axis="block">
            <View
              style={{
                ...sectionSurface(),
                width: "100%",
                maxWidth: 342,
                height: desktop ? 400 : 440,
                alignSelf: "center",
                overflow: "hidden",
              }}
            >
              <EmojiPanel
                class="flex-1"
                fill={!desktop}
                recent={recent()}
                onSelect={({ emoji, base }) => choose(emoji, base)}
                onCancel={() => log("onCancel()")}
              />
            </View>
          </DemoSection>

          <DemoSection title="In a composer" axis="block">
            <InputGroup>
              <InputGroupAddon align="inline-start">
                <Popover
                  open={picking() === "draft"}
                  onOpenChange={(open) => {
                    picking.set(open ? "draft" : null);
                    log(open ? "Picker opened" : "Picker closed");
                  }}
                >
                  <PopoverTrigger>
                    <InputGroupButton
                      size="lg"
                      variant="ghost"
                      expanded={picking() === "draft"}
                      accessibilityLabel="Emoji"
                      icon={Smile}
                    />
                  </PopoverTrigger>
                  <PopoverContent side="top" width={desktop ? 342 : 300} compact>
                    {panel(({ emoji, base }) => put(emoji, base))}
                  </PopoverContent>
                </Popover>
              </InputGroupAddon>
              <InputGroupInput
                value={draft()}
                onValueChange={(value) => draft.set(value)}
                placeholder="Message"
                accessibilityLabel="Message"
                submitBehavior={desktop ? "submit" : "newline"}
                onSubmit={() => log(`sent “${draft()}”`)}
              />
            </InputGroup>
            <Text style={{ fontSize: 12, color: ui().muted }}>
              {draft().length === 0
                ? "Pick one: it goes in at the end of the message, and leads the recent emoji."
                : `“${draft()}”`}
            </Text>
          </DemoSection>

          <DemoSection title="Reactions" axis="block">
            <Message align="start">
              <MessageAvatar name="Ana Ribeiro" />
              <MessageContent>
                <Bubble variant="muted">
                  <BubbleContent>{"Pushed 2.4 to both stores. Ship it?"}</BubbleContent>
                </Bubble>
              </MessageContent>
            </Message>
            <View style={{ paddingLeft: 42, gap: 6 }}>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                <Each of={reactions()} key={(reaction) => reaction.emoji}>
                  {(reaction) => (
                    <Toggle
                      variant="tinted"
                      text
                      pressed={reaction().mine}
                      onPressedChange={() => react(reaction().emoji)}
                      accessibilityLabel={`${reaction().emoji} ${reaction().count}${reaction().mine ? ", yours" : ""}`}
                      class="h-[26px] rounded-full px-2"
                    >
                      <Text style={{ fontSize: 14 }}>
                        {reaction().emoji}{" "}
                        <Text
                          style={{ fontSize: 12, fontWeight: "600", fontVariant: ["tabular-nums"] }}
                        >
                          {reaction().count}
                        </Text>
                      </Text>
                    </Toggle>
                  )}
                </Each>
              </View>
              {/* One cell for the bar: the emoji buttons and the picker's trigger are an `IconButton`'s
                  own size, and the row and the separator center by `style` (a group's layout is its
                  look's style, so a `class` would be left unread). */}
              <ButtonGroup
                class="border-border bg-card rounded-full border"
                style={{ padding: 3, alignItems: "center", alignSelf: "flex-start" }}
              >
                {quick.map((emoji) => (
                  <IconButton
                    variant="ghost"
                    accessibilityLabel={`React with ${emoji}`}
                    onPress={() => react(emoji)}
                  >
                    <Text style={{ fontSize: 16 }}>{emoji}</Text>
                  </IconButton>
                ))}
                <ButtonGroupSeparator
                  orientation="vertical"
                  style={{ marginStart: 3, marginEnd: 3, height: 18, alignSelf: "center" }}
                />
                <Popover
                  open={picking() === "reactions"}
                  onOpenChange={(open) => {
                    picking.set(open ? "reactions" : null);
                    log(open ? "Picker opened" : "Picker closed");
                  }}
                >
                  <PopoverTrigger>
                    <IconButton
                      variant="ghost"
                      accessibilityLabel="More reactions"
                      expanded={picking() === "reactions"}
                      icon={Plus}
                    />
                  </PopoverTrigger>
                  <PopoverContent side="top" width={desktop ? 342 : 300} compact>
                    {panel(({ base }) => react(base))}
                  </PopoverContent>
                </Popover>
              </ButtonGroup>
            </View>

            <Text style={{ fontSize: 12, color: ui().muted }}>
              {`${reactions().length} reactions · tap one to add yours or take it back`}
            </Text>
          </DemoSection>
        </DemoCard>
      </Split>
    </DemoPage>
  );
}

runDemo(App);
