import { controlHeight, font } from "@shadcn-nsh/theme";
// The input group's scenes with this library's parts: a search field (a magnifier before the
// control, a spinner while the query settles, a clear button after it, the matches under it), an
// amount with its unit after it, a composer on a 22-point radius whose plus opens a menu and whose
// send turns to stop while the reply streams, and a note whose addons sit over and under it; a card
// shows the group's states and the sizes of its buttons. The inspector says what is typed and logs
// what happened.
import {
  AtSign,
  Check,
  CircleX,
  Copy,
  CreditCard,
  FileCode,
  FileText,
  MapPin,
  Plus,
  Search,
  Send,
  Sparkles,
  Square,
  X,
} from "lucide";
import { cleanup, type InputRef, signal, Text, View } from "nsh";

import { Icon } from "@/packages/ui";
import { Bubble, BubbleContent } from "@/packages/ui/bubble";
import { RoundButton } from "@/packages/ui/button";
import {
  InputClear,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "@/packages/ui/input-group";
import { Kbd, KbdGroup } from "@/packages/ui/kbd";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/packages/ui/menu";
import { Message, MessageAvatar, MessageContent } from "@/packages/ui/message";
import { Popover, PopoverContent, PopoverTrigger } from "@/packages/ui/popover";
import { Pressable } from "@/packages/ui/pressable";
import { Spinner } from "@/packages/ui/spinner";

import { runDemo } from "./demo-entry";
import { DemoCard, DemoPage, DemoSection } from "./kit";
import { sectionSurface } from "./look";
import { desktop, Log, Panel, Split, ui } from "./stage";

/** The room a composer's text keeps above and below itself: the field's own padding, twice. */
const COMPOSER_PAD = 16;

/** How tall the composer is for the text it reports: the text plus its padding, five rows at most. */
const composerHeight = (content: number): number =>
  Math.min(content + COMPOSER_PAD, 5 * controlHeight.md);

/** What the search field finds: a stub, as in an app that has the list in memory. */
const cities = [
  { name: "Lisbon", country: "Portugal", zone: "GMT+1" },
  { name: "London", country: "United Kingdom", zone: "GMT+1" },
  { name: "Los Angeles", country: "United States", zone: "GMT−7" },
  { name: "Berlin", country: "Germany", zone: "GMT+2" },
  { name: "Tokyo", country: "Japan", zone: "GMT+9" },
  { name: "Toronto", country: "Canada", zone: "GMT−4" },
];

/** Where the query sits inside a name, so the found letters can take the accent: before, hit, after. */
function slice(name: string, query: string): [string, string, string] {
  const at = query ? name.toLowerCase().indexOf(query.toLowerCase()) : -1;
  if (at < 0) return [name, "", ""];
  return [name.slice(0, at), name.slice(at, at + query.length), name.slice(at + query.length)];
}

/** What the assistant writes back, streamed the way a reply arrives. */
const REPLY = "Both stores have it. The crash rate is flat at 0.02 %, and the notes are live.";

/** A code editor's status line: how many lines the code runs to. */
const lineCount = (code: string) => {
  const n = code.split("\n").length;
  return n === 1 ? "1 line" : `${n} lines`;
};

/** Where the dropdown's search looks. */
const SCOPES = ["Everything", "Documentation", "Blog posts"] as const;

type Turn = { id: number; mine: boolean; text: string };

function App() {
  // The field starts with a query, the way a search does when the reader comes back to it: the
  // matches are there, and clearing it brings back the hint.
  const query = signal("lo");
  const settled = signal("lo");
  const pending = signal(false);
  const amount = signal("");
  const message = signal("");
  const grown = signal(0);
  const note = signal("");
  const bio = signal("");
  const scope = signal<(typeof SCOPES)[number]>("Everything");
  const code = signal('console.log("Hello, world!");');
  const events = signal<string[]>([]);
  const log = (line: string) => events.set([line, ...events()].slice(0, 3));
  const say = (field: string, value: string) => log(`${field} “${value}”`);

  // A query settles 300 ms after the last key: what the field says at once, what it searches on
  // only once it stops changing.
  let wait: ReturnType<typeof setTimeout> | undefined;
  const search = (value: string) => {
    query.set(value);
    say("search", value);
    if (wait !== undefined) clearTimeout(wait);
    if (value.trim() === "") {
      pending.set(false);
      settled.set("");
      return;
    }
    pending.set(true);
    wait = setTimeout(() => {
      settled.set(value);
      pending.set(false);
    }, 300);
  };
  cleanup(() => {
    if (wait !== undefined) clearTimeout(wait);
  });
  const matches = () => {
    const q = settled().trim().toLowerCase();
    if (!q) return [];
    return cities
      .filter((c) => c.name.toLowerCase().includes(q) || c.country.toLowerCase().includes(q))
      .slice(0, 4);
  };

  // The conversation the composer writes into: one turn from the assistant, a short scripted reply.
  const thread = signal<Turn[]>([
    { id: 1, mine: false, text: "Pushed 2.4 to both stores. The release notes are in the draft." },
  ]);
  const replying = signal(false);
  const attaching = signal(false);
  let stream: ReturnType<typeof setInterval> | undefined;
  let ids = 2;
  const stop = () => {
    if (stream !== undefined) clearInterval(stream);
    stream = undefined;
    replying.set(false);
  };
  cleanup(stop);
  // eslint-disable-next-line no-unassigned-vars
  let composer: InputRef | undefined;
  const send = () => {
    const text = message().trim();
    if (text === "" || replying()) return;
    const id = ids++;
    thread.update((t) => [...t.slice(-3), { id, mine: true, text }]);
    say("sent", text);
    message.set("");
    // The button leaves an input method composing: end it, or its text outlives the empty value.
    composer?.commitComposition();
    grown.set(0);
    replying.set(true);
    const reply = ids++;
    thread.update((t) => [...t.slice(-3), { id: reply, mine: false, text: "" }]);
    let shown = 0;
    stream = setInterval(() => {
      shown = Math.min(REPLY.length, shown + 2);
      thread.update((t) =>
        t.map((turn) => (turn.id === reply ? { ...turn, text: REPLY.slice(0, shown) } : turn)),
      );
      if (shown >= REPLY.length) {
        stop();
        log("reply done");
      }
    }, 28);
  };

  return (
    <DemoPage title="InputGroup">
      <Text style={{ color: ui().muted }}>
        {desktop
          ? "Click a field to type; Return sends a message and Shift-Return breaks its line"
          : "Tap a field, or the icon beside it, to type"}
      </Text>

      <Split
        width={360}
        gap={16}
        inspector={
          <>
            <Panel title="value">
              <Text style={{ fontSize: 13, color: ui().text }}>
                {`search ${query() ? `“${query()}”` : "—"}`}
              </Text>
              <Text style={{ fontSize: 13, color: ui().text }}>
                {`amount ${amount() ? `${amount()} USD` : "—"}`}
              </Text>
            </Panel>
            <Log title="events" lines={events()} minHeight={92} />
          </>
        }
      >
        <View style={{ gap: 14 }}>
          {/* Search: the magnifier before the control, the work after it — a spinner while the
              query settles, then the clear button — and the matches under the field. */}
          <View style={{ gap: 8 }}>
            <InputGroup variant="soft">
              <InputGroupAddon align="inline-start">
                <InputGroupText>
                  <Icon icon={Search} size={16} tint={ui().muted} />
                </InputGroupText>
              </InputGroupAddon>
              <InputGroupInput
                value={query()}
                onValueChange={(value) => search(value)}
                placeholder="Search cities"
                accessibilityLabel="Search cities"
                returnKeyType="search"
                autoCapitalize="none"
              />
              <InputGroupAddon align="inline-end">
                <If when={pending()}>
                  <Spinner diameter={desktop ? 12 : 15} tint={ui().muted} />
                </If>
                <InputClear />
              </InputGroupAddon>
            </InputGroup>

            <If
              when={settled().trim().length > 0}
              else={
                <Text
                  style={{ fontSize: 12, color: ui().muted }}
                >{`Try “lon”, “tok” or “ber”.`}</Text>
              }
            >
              <View style={{ ...sectionSurface(), overflow: "hidden" }}>
                <If
                  when={matches().length > 0}
                  else={
                    <Text style={{ fontSize: 13, color: ui().muted, padding: 12 }}>
                      {`No city or country matches “${settled()}”.`}
                    </Text>
                  }
                >
                  <Each of={matches()}>
                    {(city, i) => {
                      const [before, hit, after] = slice(city().name, settled().trim());
                      return (
                        <Pressable
                          accessibilityLabel={`Search ${city().name}`}
                          onPress={() => {
                            search(city().name);
                            log(`picked ${city().name}`);
                          }}
                          style={{
                            borderTopWidth: i() === 0 ? 0 : 1,
                            borderTopColor: ui().line,
                          }}
                        >
                          <View
                            style={{
                              flexDirection: "row",
                              alignItems: "center",
                              gap: 8,
                              paddingHorizontal: 12,
                              paddingVertical: 8,
                            }}
                          >
                            <Icon icon={MapPin} size={14} tint={ui().muted} />
                            <Text style={{ flex: 1, minWidth: 0, fontSize: 13, color: ui().text }}>
                              {before}
                              <Text style={{ fontWeight: "700", color: ui().accent }}>{hit}</Text>
                              {after}
                              <Text style={{ color: ui().muted }}>{` · ${city().country}`}</Text>
                            </Text>
                            <Text
                              style={{
                                fontSize: 12,
                                color: ui().muted,
                                fontVariant: ["tabular-nums"],
                              }}
                            >
                              {city().zone}
                            </Text>
                          </View>
                        </Pressable>
                      );
                    }}
                  </Each>
                </If>
              </View>
            </If>
          </View>

          {/* A unit after the control, in the field's type. */}
          <InputGroup>
            <InputGroupInput
              value={amount()}
              onValueChange={(value) => {
                amount.set(value);
                say("amount", value);
              }}
              placeholder="0.00"
              keyboardType="numbers-and-punctuation"
              accessibilityLabel="Amount"
            />
            <InputGroupAddon align="inline-end">
              <InputGroupText>USD</InputGroupText>
            </InputGroupAddon>
          </InputGroup>

          {/* A composer: the group carries its radius and padding, the textarea grows with the
              message, the plus opens the attach menu (and turns to a cross while it is open), and
              the send button becomes stop while the reply streams. */}
          <View style={{ gap: 10 }}>
            <Each of={thread()}>
              {(turn) => (
                <Message align={turn().mine ? "end" : "start"}>
                  <MessageAvatar name={turn().mine ? "You" : "Maya"} />
                  <MessageContent>
                    <Bubble variant={turn().mine ? "default" : "muted"}>
                      <BubbleContent>{turn().text || "…"}</BubbleContent>
                    </Bubble>
                  </MessageContent>
                </Message>
              )}
            </Each>

            <InputGroup style={{ borderRadius: 22, padding: 6 }}>
              <InputGroupTextarea
                ref={composer}
                value={message()}
                onValueChange={(value) => {
                  message.set(value);
                  say("message", value);
                }}
                onContentSizeChange={({ size }) => grown.set(size.height)}
                style={grown() > 0 ? { height: composerHeight(grown()) } : undefined}
                placeholder="Ask anything"
                accessibilityLabel="Message"
                submitBehavior={desktop ? "submit" : "newline"}
                onSubmit={send}
              />
              <InputGroupAddon
                align="block-end"
                style={{ paddingHorizontal: 0, paddingBottom: 0, gap: 8 }}
              >
                <Popover open={attaching()} onOpenChange={(open) => attaching.set(open)}>
                  <PopoverTrigger>
                    <RoundButton
                      variant="secondary"
                      size="sm"
                      accessibilityLabel="Add an attachment"
                      style={{
                        transform: attaching() ? "rotate(45deg)" : undefined,
                        transitionProperty: "transform",
                        transitionDuration: 200,
                        transitionTimingFunction: "ease-out",
                      }}
                      icon={Plus}
                    />
                  </PopoverTrigger>
                  <PopoverContent side="top" sideOffset={10} width={200} compact>
                    <Pressable
                      accessibilityLabel="Attach a file"
                      onPress={() => {
                        attaching.set(false);
                        log("attach: a file");
                      }}
                      style={{ flexDirection: "row", alignItems: "center", gap: 8, padding: 6 }}
                    >
                      <Icon icon={FileText} size={14} tint={ui().muted} />
                      <Text style={{ fontSize: 13, color: ui().text }}>Attach a file</Text>
                    </Pressable>
                    <Pressable
                      accessibilityLabel="Mention someone"
                      onPress={() => {
                        attaching.set(false);
                        log("attach: a mention");
                      }}
                      style={{ flexDirection: "row", alignItems: "center", gap: 8, padding: 6 }}
                    >
                      <Icon icon={AtSign} size={14} tint={ui().muted} />
                      <Text style={{ fontSize: 13, color: ui().text }}>Mention someone</Text>
                    </Pressable>
                  </PopoverContent>
                </Popover>
                <View style={{ flex: 1 }} />
                <Text style={{ flexShrink: 1, minWidth: 0, fontSize: 11, color: ui().muted }}>
                  {desktop
                    ? "Return sends · Shift-Return breaks the line"
                    : "Return breaks the line"}
                </Text>
                <If
                  when={replying()}
                  else={
                    <RoundButton
                      size="sm"
                      accessibilityLabel="Send"
                      disabled={message().trim().length === 0}
                      onPress={send}
                      icon={Send}
                    />
                  }
                >
                  <RoundButton
                    size="sm"
                    accessibilityLabel="Stop the reply"
                    onPress={() => {
                      stop();
                      log("reply stopped");
                    }}
                    icon={Square}
                  />
                </If>
              </InputGroupAddon>
            </InputGroup>
          </View>

          {/* Addons over and under the control: a `block-start` addon takes a line of its own, and
              so does a `block-end` one. */}
          <InputGroup>
            <InputGroupAddon align="block-start">
              <Icon icon={Sparkles} size={14} tint={ui().muted} />
              <InputGroupText>Improve the wording</InputGroupText>
            </InputGroupAddon>
            <InputGroupTextarea
              value={note()}
              onValueChange={(value) => {
                note.set(value);
                say("note", value);
              }}
              placeholder="What changed?"
              accessibilityLabel="Release note"
            />
            <InputGroupAddon align="block-end">
              <InputGroupText>{`${note().length} / 200`}</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
        </View>
      </Split>

      <DemoCard>
        <DemoSection title="States">
          <InputGroup>
            <InputGroupAddon align="inline-start">
              <InputGroupText>@</InputGroupText>
            </InputGroupAddon>
            <InputGroupInput placeholder="Handle" accessibilityLabel="Handle" />
          </InputGroup>
          <InputGroup invalid>
            <InputGroupAddon align="inline-start">
              <InputGroupText>@</InputGroupText>
            </InputGroupAddon>
            <InputGroupInput value="ada@" accessibilityLabel="Handle, rejected" />
          </InputGroup>
          <InputGroup disabled>
            <InputGroupAddon align="inline-start">
              <InputGroupText>@</InputGroupText>
            </InputGroupAddon>
            <InputGroupInput value="ada" accessibilityLabel="Handle, disabled" />
          </InputGroup>
        </DemoSection>

        <DemoSection title="Button sizes">
          <InputGroup>
            <InputGroupInput placeholder="Filter the list" accessibilityLabel="Filter the list" />
            <InputGroupAddon align="inline-end">
              <InputGroupButton accessibilityLabel="Apply the filter" icon={Search} />
              <InputGroupButton size="lg" accessibilityLabel="Clear the filter" icon={X} />
              <InputGroupButton accessibilityLabel="Copy the filter" icon={CircleX} />
              <InputGroupButton size="lg" accessibilityLabel="Save the filter" icon={Send} />
            </InputGroupAddon>
          </InputGroup>
        </DemoSection>

        <DemoSection title="Variants">
          <InputGroup>
            <InputGroupInput placeholder="Default field" accessibilityLabel="Default field" />
          </InputGroup>
          <InputGroup variant="soft">
            <InputGroupInput placeholder="Soft field" accessibilityLabel="Soft field" />
          </InputGroup>
          <InputGroup variant="ghost">
            <InputGroupInput placeholder="Ghost field" accessibilityLabel="Ghost field" />
          </InputGroup>
        </DemoSection>

        <DemoSection title="Field sizes">
          <InputGroup size="sm">
            <InputGroupAddon align="inline-start">
              <InputGroupText>@</InputGroupText>
            </InputGroupAddon>
            <InputGroupInput placeholder="Small" accessibilityLabel="Small handle" />
          </InputGroup>
          <InputGroup size="md">
            <InputGroupAddon align="inline-start">
              <InputGroupText>@</InputGroupText>
            </InputGroupAddon>
            <InputGroupInput placeholder="md" accessibilityLabel="md handle" />
          </InputGroup>
          <InputGroup size="lg">
            <InputGroupAddon align="inline-start">
              <InputGroupText>@</InputGroupText>
            </InputGroupAddon>
            <InputGroupInput placeholder="Large" accessibilityLabel="Large handle" />
          </InputGroup>
        </DemoSection>
      </DemoCard>
      <DemoCard>
        {/* The uses shadcn shows, one group each: a word or an icon on either side, a button, a key
            hint, a menu, a spinner, a code editor's header and status line, and the same group
            right to left. */}
        <DemoSection title="Text">
          <InputGroup>
            <InputGroupAddon align="inline-start">
              <InputGroupText>https://</InputGroupText>
            </InputGroupAddon>
            <InputGroupInput placeholder="example" accessibilityLabel="Site" />
            <InputGroupAddon align="inline-end">
              <InputGroupText>.com</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
          <InputGroup>
            <InputGroupInput placeholder="Enter your username" accessibilityLabel="Work email" />
            <InputGroupAddon align="inline-end">
              <InputGroupText>@company.com</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
          <InputGroup>
            <InputGroupTextarea
              value={bio()}
              onValueChange={(value) => bio.set(value.slice(0, 120))}
              placeholder="Write a short bio"
              style={{ minHeight: 64 }}
              accessibilityLabel="Bio"
            />
            <InputGroupAddon align="block-end">
              <InputGroupText>{`${120 - bio().length} characters left`}</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
        </DemoSection>

        <DemoSection title="Icon, button and key">
          <InputGroup>
            <InputGroupAddon align="inline-start">
              <InputGroupText>
                <Icon icon={CreditCard} size={16} tint={ui().muted} />
              </InputGroupText>
            </InputGroupAddon>
            <InputGroupInput placeholder="Card number" accessibilityLabel="Card number" />
            <InputGroupAddon align="inline-end">
              <InputGroupText>
                <Icon icon={Check} size={16} tint={ui().muted} />
              </InputGroupText>
            </InputGroupAddon>
          </InputGroup>
          <InputGroup>
            <InputGroupInput placeholder="Type to search…" accessibilityLabel="Search the web" />
            <InputGroupAddon align="inline-end">
              <InputGroupButton variant="secondary" onPress={() => log("search pressed")}>
                Search
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          <InputGroup>
            <InputGroupAddon align="inline-start">
              <InputGroupText>
                <Icon icon={Search} size={16} tint={ui().muted} />
              </InputGroupText>
            </InputGroupAddon>
            <InputGroupInput placeholder="Search…" accessibilityLabel="Search the docs" />
            <InputGroupAddon align="inline-end">
              <KbdGroup>
                <Kbd>⌘</Kbd>
                <Kbd>K</Kbd>
              </KbdGroup>
            </InputGroupAddon>
          </InputGroup>
        </DemoSection>

        <DemoSection title="Menu and spinner">
          <InputGroup>
            <InputGroupInput placeholder="Enter search query" accessibilityLabel="Query" />
            <InputGroupAddon align="inline-end">
              <Menu>
                <MenuTrigger>
                  <InputGroupButton accessibilityLabel="Search in">
                    {`${scope()} ▾`}
                  </InputGroupButton>
                </MenuTrigger>
                <MenuContent side="bottom" align="end">
                  <Each of={SCOPES}>
                    {(s) => (
                      <MenuItem
                        onSelect={() => {
                          scope.set(s());
                          log(`search in ${s()}`);
                        }}
                      >
                        {s()}
                      </MenuItem>
                    )}
                  </Each>
                </MenuContent>
              </Menu>
            </InputGroupAddon>
          </InputGroup>
          <InputGroup>
            <InputGroupInput value="Quarterly report" accessibilityLabel="Title, saving" readOnly />
            <InputGroupAddon align="inline-end">
              <Spinner diameter={desktop ? 12 : 15} tint={ui().muted} />
              <InputGroupText>Saving…</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
        </DemoSection>

        <DemoSection title="Code editor">
          <InputGroup>
            <InputGroupAddon align="block-start" style={{ justifyContent: "space-between" }}>
              <InputGroupText>
                <Icon icon={FileCode} size={14} tint={ui().muted} />
                script.js
              </InputGroupText>
              <InputGroupButton
                accessibilityLabel="Copy the code"
                onPress={() => log("code copied")}
                icon={Copy}
              />
            </InputGroupAddon>
            <InputGroupTextarea
              value={code()}
              onValueChange={(value) => code.set(value)}
              style={{ minHeight: 96, fontFamily: font.mono }}
              accessibilityLabel="Code"
            />
            <InputGroupAddon align="block-end" style={{ justifyContent: "space-between" }}>
              <InputGroupText>{lineCount(code())}</InputGroupText>
              <InputGroupButton size="sm" variant="default" onPress={() => log("run")}>
                Run
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </DemoSection>

        <DemoSection title="Right to left">
          <View style={{ direction: "rtl", width: "100%" }}>
            <InputGroup>
              <InputGroupAddon align="inline-start">
                <InputGroupText>
                  <Icon icon={Search} size={16} tint={ui().muted} />
                </InputGroupText>
              </InputGroupAddon>
              <InputGroupInput placeholder="بحث" accessibilityLabel="بحث" />
              <InputGroupAddon align="inline-end">
                <InputGroupText>١٢ نتيجة</InputGroupText>
              </InputGroupAddon>
            </InputGroup>
          </View>
        </DemoSection>
      </DemoCard>
    </DemoPage>
  );
}

runDemo(App);
