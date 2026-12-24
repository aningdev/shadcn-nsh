// The app preview: a working mail window that shows the theme on real, dense application surfaces.
// The mailbox sidebar sits on the chrome layer, the message list and reader on the card in the
// page, and the reader follows the selected row.
import { colors, resolveSurface } from "@shadcn-nsh/theme";
import { signal, Text, View, windowSize } from "nsh";

import { Avatar } from "@/packages/ui/avatar";
import { Badge } from "@/packages/ui/badge";
import { Button, IconButton } from "@/packages/ui/button";
import { Card } from "@/packages/ui/card";
import { Input } from "@/packages/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/packages/ui/input-group";
import { ItemContent, ItemTitle } from "@/packages/ui/item";
import { File, Icon, Search, Star, Undo2 } from "@/packages/ui/lib/icons";
import { Listbox, ListboxItem } from "@/packages/ui/listbox";
import { Switch } from "@/packages/ui/switch";

const MAILBOXES = [
  { id: "inbox", label: "Inbox", count: 12 },
  { id: "sent", label: "Sent", count: 0 },
  { id: "drafts", label: "Drafts", count: 3 },
  { id: "archive", label: "Archive", count: 0 },
] as const;

interface Message {
  id: string;
  sender: string;
  subject: string;
  preview: string;
  time: string;
  body: string[];
  labels: { text: string; tone: "primary" | "info" | "success" | "warning" | "neutral" }[];
}

const MESSAGES: Message[] = [
  {
    id: "launch",
    sender: "Mira Chen",
    subject: "Q3 launch review",
    preview: "The new onboarding flow is ready for your pass.",
    time: "9:41 AM",
    labels: [
      { text: "Product", tone: "primary" },
      { text: "Needs reply", tone: "warning" },
    ],
    body: [
      "Hi team,",
      "The onboarding flow is ready for review. I moved the workspace step ahead of billing so that new accounts reach the first useful screen sooner.",
      "Please look at the empty states and the invite dialog before Thursday. I left notes on both in the shared file.",
      "Thanks,",
    ],
  },
  {
    id: "renewal",
    sender: "Jonas Weber",
    subject: "Re: Contract renewal",
    preview: "Legal cleared the revised terms this morning.",
    time: "8:15 AM",
    labels: [{ text: "Finance", tone: "info" }],
    body: [
      "Hello,",
      "Legal cleared the revised terms this morning. The annual cap and the data processing addendum are unchanged from the last draft.",
      "If you are happy with the redlines we can send the final copy for signature today.",
    ],
  },
  {
    id: "design",
    sender: "Priya Shah",
    subject: "Design sync notes",
    preview: "Sharing the action items from Thursday's review.",
    time: "Yesterday",
    labels: [{ text: "Design", tone: "neutral" }],
    body: [
      "Hi,",
      "Sharing the action items from Thursday's review: tighten the inspector spacing, check the contrast warning copy, and prepare the new surface examples.",
      "I will follow up with a shorter list on Monday.",
    ],
  },
  {
    id: "digest",
    sender: "Studio Team",
    subject: "Weekly digest",
    preview: "Five updates from across the team.",
    time: "Mon",
    labels: [{ text: "Newsletter", tone: "success" }],
    body: [
      "This week: the component gallery gained eight previews, the theme studio replaced its inspector, and the website moved to the new navigation.",
      "Read the full notes in the workspace.",
    ],
  },
];

function MailboxSidebar(props: {
  mailbox: () => string;
  setMailbox: (next: string) => void;
  compact: boolean;
}) {
  const chrome = () => resolveSurface({ layer: "chrome" });
  return (
    <View
      {...chrome().platformProps}
      style={[
        chrome().materialStyle,
        {
          width: props.compact ? "100%" : 188,
          flexShrink: 0,
          padding: 12,
          gap: 12,
        },
      ]}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <Text style={{ fontSize: 15, fontWeight: "600", color: colors.foreground }}>Mail</Text>
      </View>
      <Button variant="default" size="sm" testID="compose-button" onPress={() => {}}>
        Compose
      </Button>
      <Listbox
        accessibilityLabel="Mailboxes"
        style={{ gap: 2 }}
        value={props.mailbox()}
        onValueChange={(next) => {
          if (typeof next === "string") props.setMailbox(next);
        }}
      >
        <Each of={MAILBOXES}>
          {(box) => (
            <ListboxItem value={box().id} textValue={box().label} testID={`mailbox-${box().id}`}>
              <ItemContent>
                <ItemTitle>{box().label}</ItemTitle>
              </ItemContent>
              {box().count > 0 ? <Badge size="sm">{String(box().count)}</Badge> : null}
            </ListboxItem>
          )}
        </Each>
      </Listbox>
      <View style={{ flex: 1 }} />
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 2 }}>
        <Avatar name="Ada Lovelace" style={{ width: 24, height: 24 }} />
        <Text style={{ fontSize: 12, color: colors.foreground, flexShrink: 1, numberOfLines: 1 }}>
          Ada Lovelace
        </Text>
      </View>
    </View>
  );
}

function MessageList(props: {
  selected: () => string;
  setSelected: (next: string) => void;
  width: number | "100%";
  showSearch: boolean;
}) {
  return (
    <View
      style={{
        width: props.width,
        flexShrink: props.width === "100%" ? 1 : 0,
        borderLeftWidth: 1,
        borderRightWidth: 1,
        borderColor: colors.line,
        minWidth: 0,
      }}
    >
      {props.showSearch ? (
        <View
          style={{
            padding: 8,
            borderBottomWidth: 1,
            borderColor: colors.line,
          }}
        >
          <InputGroup variant="soft">
            <InputGroupAddon align="inline-start">
              <Icon icon={Search} size={14} tint={colors.mutedForeground} />
            </InputGroupAddon>
            <InputGroupInput placeholder="Search mail" accessibilityLabel="Search mail" />
          </InputGroup>
        </View>
      ) : null}
      <Listbox
        accessibilityLabel="Messages"
        style={{ gap: 2, padding: 4 }}
        value={props.selected()}
        onValueChange={(next) => {
          if (typeof next === "string") props.setSelected(next);
        }}
      >
        <Each of={MESSAGES}>
          {(message) => (
            <ListboxItem
              value={message().id}
              textValue={`${message().sender} ${message().subject}`}
              testID={`mail-item-${message().id}`}
            >
              <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start", flex: 1 }}>
                <Avatar name={message().sender} style={{ width: 28, height: 28 }} />
                <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 6,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: "600",
                        color: colors.foreground,
                        numberOfLines: 1,
                      }}
                    >
                      {message().sender}
                    </Text>
                    <Text style={{ fontSize: 10, color: colors.mutedForeground }}>
                      {message().time}
                    </Text>
                  </View>
                  <Text style={{ fontSize: 12, color: colors.foreground, numberOfLines: 1 }}>
                    {message().subject}
                  </Text>
                  <Text style={{ fontSize: 11, color: colors.mutedForeground, numberOfLines: 2 }}>
                    {message().preview}
                  </Text>
                </View>
              </View>
            </ListboxItem>
          )}
        </Each>
      </Listbox>
    </View>
  );
}

function Reader(props: { message: Message; narrow: boolean }) {
  return (
    <View style={{ flex: 1, minWidth: 0, padding: 16, gap: 12 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <Text
          style={{
            fontSize: 16,
            fontWeight: "600",
            color: colors.foreground,
            flex: 1,
            numberOfLines: props.narrow ? 2 : 1,
          }}
        >
          {props.message.subject}
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <IconButton variant="ghost" size="sm" icon={Star} accessibilityLabel="Star message" />
          <IconButton variant="ghost" size="sm" icon={File} accessibilityLabel="Archive message" />
          <IconButton variant="ghost" size="sm" icon={Undo2} accessibilityLabel="Reply later" />
        </View>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Avatar name={props.message.sender} style={{ width: 28, height: 28 }} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text
            style={{
              fontSize: 13,
              fontWeight: "600",
              color: colors.foreground,
              numberOfLines: 1,
            }}
          >
            {props.message.sender}
          </Text>
          <Text style={{ fontSize: 11, color: colors.mutedForeground }}>
            {`To: Ada Lovelace · ${props.message.time}`}
          </Text>
        </View>
        <Each of={props.message.labels}>
          {(label) => (
            <Badge tone={label().tone} size="sm">
              {label().text}
            </Badge>
          )}
        </Each>
      </View>
      <View style={{ gap: 10, flex: 1 }}>
        <Each of={props.message.body}>
          {(line) => (
            <Text style={{ fontSize: 13, lineHeight: 19, color: colors.foreground }}>{line()}</Text>
          )}
        </Each>
      </View>
      <View
        style={{
          flexDirection: props.narrow ? "column" : "row",
          alignItems: props.narrow ? "stretch" : "center",
          gap: 8,
        }}
      >
        <View style={{ flex: 1 }}>
          <Input placeholder="Write a reply…" accessibilityLabel="Reply" />
        </View>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Button variant="ghost" size="sm" onPress={() => {}}>
            Reply
          </Button>
          <Button variant="secondary" size="sm" onPress={() => {}}>
            Forward
          </Button>
          <Button variant="default" size="sm" onPress={() => {}}>
            Send
          </Button>
        </View>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Text style={{ fontSize: 11, color: colors.mutedForeground }}>Notifications</Text>
        <Switch defaultChecked accessibilityLabel="Message notifications" />
      </View>
    </View>
  );
}

export function AppPreview() {
  const selected = signal("launch");
  const mailbox = signal("inbox");
  const available = signal(0);
  const compact = () => {
    const width = available();
    return width > 0 ? width < 560 : windowSize().width < 760;
  };
  const wide = () => {
    const width = available();
    return width > 0 ? width >= 800 : windowSize().width >= 1180;
  };
  const message = () => MESSAGES.find((item) => item.id === selected()) ?? MESSAGES[0];

  return (
    <View
      style={{ width: "100%", maxWidth: 900, alignSelf: "center" }}
      onLayout={(event) => available.set(event.bounds.size.width)}
    >
      {compact() ? (
        <View style={{ gap: 12 }}>
          <Card style={{ overflow: "hidden", gap: 0 }}>
            <MessageList
              selected={selected}
              setSelected={(next) => selected.set(next)}
              width="100%"
              showSearch={false}
            />
            <View style={{ height: 1, backgroundColor: colors.line }} />
            <Reader message={message()} narrow />
          </Card>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <Text style={{ fontSize: 12, color: colors.mutedForeground }}>Mailboxes</Text>
            <View style={{ flex: 1 }}>
              <Listbox
                accessibilityLabel="Mailboxes"
                orientation="horizontal"
                value={mailbox()}
                onValueChange={(next) => {
                  if (typeof next === "string") mailbox.set(next);
                }}
              >
                <Each of={MAILBOXES}>
                  {(box) => (
                    <ListboxItem value={box().id} textValue={box().label}>
                      <ItemContent>
                        <ItemTitle>{box().label}</ItemTitle>
                      </ItemContent>
                    </ListboxItem>
                  )}
                </Each>
              </Listbox>
            </View>
          </View>
        </View>
      ) : (
        <Card style={{ overflow: "hidden" }}>
          <View style={{ flexDirection: "row", minHeight: 580 }}>
            {wide() ? (
              <MailboxSidebar
                mailbox={mailbox}
                setMailbox={(next) => mailbox.set(next)}
                compact={false}
              />
            ) : null}
            <MessageList
              selected={selected}
              setSelected={(next) => selected.set(next)}
              width={wide() ? 248 : 220}
              showSearch
            />
            <Reader message={message()} narrow={!wide()} />
          </View>
        </Card>
      )}
    </View>
  );
}
