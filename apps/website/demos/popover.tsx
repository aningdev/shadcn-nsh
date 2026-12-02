// The official popover scene (`references/nsh/website/demos/el-popover.tsx`) with this library's
// parts: one panel over a trigger, its side and offset chosen in the inspector, a button below
// that counts the presses a press outside costs it, and the last lifecycle lines. The hover
// section below is the official gallery's hover scene: `openOnHover` opens the same panel on a
// mention, a link preview and a ticker, with delays set below.
import { alpha, feedback } from "@shadcn-nsh/theme";
import { Code, Ellipsis } from "lucide";
import { mount, signal, Text, View } from "nsh";

import { avatarIdentity } from "@/packages/ui/avatar";
import { Button } from "@/packages/ui/button";
import { Icon } from "@/packages/ui/lib/icons";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
  type PopoverOpenChangeReason,
} from "@/packages/ui/popover";

import { DemoPage, DemoSection } from "./kit";
import { desktop, Log, Segmented, Split, ui, wide } from "./stage";

type Placement = "top" | "bottom" | "left" | "right";

/** A mention's or a link's trigger: a run of text the pointer rests on. */
const linkText = () => ({
  fontSize: 15,
  color: ui().accent,
});

function App() {
  const placement = signal<Placement>("bottom");
  const offset = signal(8);
  const presses = signal(0);
  const openDelay = signal(600);
  const closeDelay = signal(300);
  const following = signal(false);
  const price = signal(227.52);
  const events = signal<string[]>([]);
  let timer: ReturnType<typeof setInterval> | undefined;
  const log =
    (name: string) =>
    ({ open, reason }: { open: boolean; reason: PopoverOpenChangeReason }) =>
      events.set([`${name} ${open ? "opened" : "closed"} · ${reason}`, ...events()].slice(0, 6));
  const ada = avatarIdentity("Ada Lovelace");
  const hoverProps = () => ({
    openOnHover: true,
    openDelay: openDelay(),
    closeDelay: closeDelay(),
    placement: placement(),
    offset: 8,
    margin: 12,
  });
  /** Running text in a wrapping row: one piece per word, so a line breaks between words. */
  const words = (s: string) =>
    s.split(" ").map((word) => <Text style={{ fontSize: 15, color: ui().text }}>{word}</Text>);

  // A mention: the person's panel, with a button that works because the pointer can move into it.
  const mention = () => (
    <Popover {...hoverProps()} onOpenChange={log("@ada")}>
      <PopoverTrigger>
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
      </PopoverTrigger>
      <PopoverContent width={240}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              borderWidth: 1,
              borderColor: ada.border,
              backgroundColor: ada.background,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 15, fontWeight: "600", color: ada.foreground }}>AL</Text>
          </View>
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
      </PopoverContent>
    </Popover>
  );

  // A link with a preview of the page behind it.
  const preview = () => (
    <Popover {...hoverProps()} onOpenChange={log("taffy")}>
      <PopoverTrigger>
        <View
          role="link"
          focusVisibleStyle={feedback.focusRing({ offset: 1 })}
          style={{ borderBottomWidth: 1, borderBottomColor: alpha(ui().accent, 0.4) }}
        >
          <Text style={linkText()}>Taffy</Text>
        </View>
      </PopoverTrigger>
      <PopoverContent width={240}>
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
            <Text style={{ fontSize: 11.5, color: ui().faint }}>DioxusLabs/taffy</Text>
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
      </PopoverContent>
    </Popover>
  );

  // A ticker whose quote ticks while its panel is open.
  const ticker = () => (
    <Popover
      {...hoverProps()}
      onOpenChange={log("$AAPL")}
      onOpen={() => {
        timer = setInterval(
          () => price.set(Math.round((price() + (Math.random() - 0.48) * 0.6) * 100) / 100),
          900,
        );
      }}
      onClose={() => clearInterval(timer)}
    >
      <PopoverTrigger>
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
      </PopoverTrigger>
      <PopoverContent width={220}>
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
      </PopoverContent>
    </Popover>
  );

  return (
    <DemoPage title="Popover">
      <Text style={{ color: ui().muted }}>
        {desktop
          ? "Open it, then click “Count” below: one click closes it and presses the button"
          : "Open it, then tap “Count” below: the tap only closes it"}
      </Text>

      <Split
        gap={14}
        inspector={
          <>
            <Segmented
              label="placement"
              options={["top", "bottom", "left", "right"] as Placement[]}
              value={placement()}
              onChange={(value) => placement.set(value)}
            />
            <Segmented
              label="offset"
              options={[0, 8, 16] as number[]}
              value={offset()}
              onChange={(value) => offset.set(value)}
            />
            <Log title="onOpenChange({ open, reason })" lines={events()} minHeight={92} />
          </>
        }
      >
        <View
          style={{
            height: wide() ? 280 : 200,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
          }}
        >
          <Popover onOpenChange={log("press")}>
            <PopoverTrigger variant="outline">Order 1024</PopoverTrigger>
            <PopoverContent placement={placement()} offset={offset()} margin={12} width={260}>
              <PopoverHeader style={{ gap: 2 }}>
                <PopoverTitle
                  style={{
                    fontSize: desktop ? 14 : 16,
                    fontWeight: "600",
                    color: ui().text,
                  }}
                >
                  Shipped yesterday
                </PopoverTitle>
                <PopoverDescription style={{ fontSize: desktop ? 12 : 13, color: ui().muted }}>
                  Arriving Friday. The trigger, a press outside and Escape close this.
                </PopoverDescription>
              </PopoverHeader>
              <View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}>
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: ui().up }} />
                <Text style={{ fontSize: 12, color: ui().up }}>In transit</Text>
              </View>
            </PopoverContent>
          </Popover>
          <Popover>
            <PopoverTrigger
              variant="ghost"
              size="icon"
              icon={Ellipsis}
              accessibilityLabel="More about the order"
            />
            <PopoverContent placement={placement()} offset={offset()} margin={12} width={220}>
              <PopoverDescription style={{ fontSize: 12, color: ui().muted }}>
                Same-day dispatch on orders before noon.
              </PopoverDescription>
            </PopoverContent>
          </Popover>
        </View>
        <Button
          variant="secondary"
          onPress={() => presses.update((n) => n + 1)}
          style={{ justifyContent: "center" }}
        >
          {`Count · pressed ${presses()}×`}
        </Button>
      </Split>

      <DemoSection title="Open on hover" axis="block">
        <Text style={{ color: ui().muted }}>
          {desktop
            ? "Rest the pointer on a mention, a link or a ticker, then move into the panel"
            : "Tap a mention, a link or a ticker; tap outside to close"}
        </Text>
        <View style={{ gap: 18, alignItems: "flex-start" }}>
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
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            {words("Today:")}
            {ticker()}
          </View>
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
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
        </View>
      </DemoSection>
    </DemoPage>
  );
}

mount(App);
