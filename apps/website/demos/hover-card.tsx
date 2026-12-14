// The hover card scene: a mention, a link preview, a live quote and a venue's pin, each a preview
// that opens while the pointer rests and lets the pointer move into the card. The delays and the
// side are set below, and every change is logged with the reason `nsh/base` gave.
import { alpha, feedback } from "@shadcn-nsh/theme";
import { Code, MapPin } from "lucide";
import { mount, signal, Text, View } from "nsh";

import { Icon } from "@/packages/ui";
import { Avatar } from "@/packages/ui/avatar";
import { Button } from "@/packages/ui/button";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  type HoverCardOpenChangeReason,
} from "@/packages/ui/hover-card";

import { DemoPage } from "./kit";
import { desktop, Log, Segmented, Split, ui } from "./stage";

type Placement = "top" | "bottom" | "left" | "right";

function App() {
  const placement = signal<Placement>("bottom");
  const openDelay = signal(600);
  const closeDelay = signal(300);
  const following = signal(false);
  const price = signal(227.52);
  const events = signal<string[]>([]);
  let timer: ReturnType<typeof setInterval> | undefined;
  const log =
    (name: string) => (open: boolean, details: { reason: HoverCardOpenChangeReason | "none" }) =>
      events.set(
        [`${name} ${open ? "opened" : "closed"} · ${details.reason}`, ...events()].slice(0, 6),
      );
  /** Running text in a wrapping row: one piece per word, so a line breaks between words. */
  const words = (s: string) =>
    s.split(" ").map((word) => <Text style={{ fontSize: 15, color: ui().text }}>{word}</Text>);

  // A mention: the person's card, with a button that works because the pointer can move into it.
  const mention = () => (
    <HoverCard openDelay={openDelay()} closeDelay={closeDelay()} onOpenChange={log("@ada")}>
      <HoverCardTrigger>
        <View
          role="link"
          focusVisibleStyle={feedback.focusRing({ offset: 1 })}
          style={{
            borderRadius: 4,
            borderWidth: 1,
            borderColor: "transparent",
            paddingHorizontal: 2,
            marginHorizontal: -3,
          }}
          hoverStyle={{ backgroundColor: alpha(ui().accent, 0.14) }}
        >
          <Text style={{ fontSize: 15, fontWeight: "600", color: ui().accent }}>@ada</Text>
        </View>
      </HoverCardTrigger>
      <HoverCardContent side={placement()} sideOffset={8} collisionPadding={12} width={240}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <Avatar name="Ada Lovelace" style={{ width: 40, height: 40 }} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ fontSize: 15, fontWeight: "600", color: ui().text }}>Ada Lovelace</Text>
            <Text style={{ fontSize: 12, color: ui().muted }}>Analyst · Engines</Text>
          </View>
        </View>
        <Text style={{ fontSize: 13, lineHeight: 18, color: ui().text }}>
          Writes the first programs for the Analytical Engine.
        </Text>
        <Button
          variant={following() ? "secondary" : "default"}
          onPress={() => following.set(!following())}
        >
          {following() ? "Following" : "Follow"}
        </Button>
      </HoverCardContent>
    </HoverCard>
  );

  // A link with a preview of the page behind it.
  const preview = () => (
    <HoverCard openDelay={openDelay()} closeDelay={closeDelay()} onOpenChange={log("taffy")}>
      <HoverCardTrigger>
        <View
          role="link"
          focusVisibleStyle={feedback.focusRing({ offset: 1 })}
          style={{ borderBottomWidth: 1, borderBottomColor: alpha(ui().accent, 0.4) }}
        >
          <Text style={{ fontSize: 15, color: ui().accent }}>Taffy</Text>
        </View>
      </HoverCardTrigger>
      <HoverCardContent side={placement()} sideOffset={8} collisionPadding={12} width={240}>
        {/* The site's mark on a raised tile and its domain, then the page. */}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              backgroundColor: ui().raised.backgroundColor,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon icon={Code} size={16} tint={ui().text} />
          </View>
          <View style={{ flex: 1, gap: 1 }}>
            <Text style={{ fontSize: 12, fontWeight: "500", color: ui().text }}>github.com</Text>
            <Text style={{ fontSize: 11.5, color: ui().muted }}>DioxusLabs/taffy</Text>
          </View>
        </View>
        <View style={{ gap: 4 }}>
          <Text style={{ fontSize: 14, fontWeight: "600", color: ui().text }}>
            taffy: flexbox, grid and block layout
          </Text>
          <Text style={{ fontSize: 12, color: ui().muted }}>
            A high-performance UI layout library written in Rust.
          </Text>
        </View>
      </HoverCardContent>
    </HoverCard>
  );

  // A ticker whose quote ticks while its card is open.
  const ticker = () => (
    <HoverCard
      openDelay={openDelay()}
      closeDelay={closeDelay()}
      onOpenChange={log("$AAPL")}
      onOpen={() => {
        timer = setInterval(
          () => price.set(Math.round((price() + (Math.random() - 0.48) * 0.6) * 100) / 100),
          900,
        );
      }}
      onClose={() => clearInterval(timer)}
    >
      <HoverCardTrigger>
        <View
          focusable
          focusVisibleStyle={feedback.focusRing({ offset: 1 })}
          style={{
            paddingHorizontal: 8,
            height: 26,
            borderRadius: 13,
            justifyContent: "center",
            borderWidth: 1,
            borderColor: alpha(ui().up, 0.3),
            backgroundColor: alpha(ui().up, 0.1),
          }}
        >
          <Text style={{ fontSize: 13, fontWeight: "600", color: ui().up }}>$AAPL ▲</Text>
        </View>
      </HoverCardTrigger>
      <HoverCardContent side={placement()} sideOffset={8} collisionPadding={12} width={220}>
        <Text style={{ fontSize: 12, color: ui().muted }}>Apple Inc. · live</Text>
        <Text
          style={{
            fontSize: 26,
            fontWeight: "600",
            color: ui().text,
            fontVariant: ["tabular-nums"],
          }}
        >
          {price().toFixed(2)}
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: price() >= 224.1 ? ui().up : ui().down,
            fontVariant: ["tabular-nums"],
          }}
        >
          {price() >= 224.1 ? "+" : ""}
          {(price() - 224.1).toFixed(2)} today
        </Text>
      </HoverCardContent>
    </HoverCard>
  );

  // A pin: the trigger is an icon button of its own, the card the place it marks.
  const pin = () => (
    <HoverCard openDelay={openDelay()} closeDelay={closeDelay()} onOpenChange={log("taffy hq")}>
      <HoverCardTrigger size="icon" accessibilityLabel="Taffy HQ">
        <Icon icon={MapPin} size={14} tint={ui().accent} />
      </HoverCardTrigger>
      <HoverCardContent side={placement()} sideOffset={8} collisionPadding={12} width={220}>
        <Text style={{ fontSize: 13, fontWeight: "600", color: ui().text }}>Taffy HQ</Text>
        <Text style={{ fontSize: 12, color: ui().muted }}>1 Dock Walk · 2 min from the bridge</Text>
      </HoverCardContent>
    </HoverCard>
  );

  return (
    <DemoPage title="HoverCard">
      <Text style={{ color: ui().muted }}>
        {desktop
          ? "Rest the pointer on a mention, a link, a ticker or a pin, then move into the card"
          : "Tap a mention, a link, a ticker or a pin; tap outside to close"}
      </Text>

      <Split
        gap={14}
        inspector={
          <>
            <Segmented
              label="side"
              options={["top", "bottom", "left", "right"] as Placement[]}
              value={placement()}
              onChange={(value) => placement.set(value)}
            />
            <Segmented
              label="openDelay"
              options={[0, 300, 600, 1200] as number[]}
              value={openDelay()}
              onChange={(value) => openDelay.set(value)}
            />
            <Segmented
              label="closeDelay"
              options={[0, 300, 1000] as number[]}
              value={closeDelay()}
              onChange={(value) => closeDelay.set(value)}
            />
            <Log title="onOpenChange(open, { reason })" lines={events()} minHeight={92} />
          </>
        }
      >
        <View style={{ maxWidth: 480 }}>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              alignItems: "center",
              columnGap: 4,
              rowGap: 6,
            }}
          >
            {words("Ask")}
            {mention()}
            {words("about the layout engine,")}
            {/* The period stays with the link. */}
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              {preview()}
              {words(".")}
            </View>
            {words("Follow")}
            {ticker()}
            {words("today, and the stand is at")}
            {/* The period stays with the pin. */}
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              {pin()}
              {words(".")}
            </View>
          </View>
        </View>
      </Split>
    </DemoPage>
  );
}

mount(App);
