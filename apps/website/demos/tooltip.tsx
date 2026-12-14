// The official tooltip scene (`references/nsh/website/demos/el-tooltip.tsx`) with this library's
// parts: three icon buttons with hints above and below them, a pin that shows them all without a
// pointer, and an inspector holding the last press and the last six hint lines. A phone keeps the
// official's frame: the tools fill what the page leaves, centered, with the pin under them and
// the state below that; a wide window puts the state beside them.
import { Share, Star, Trash, type IconNode } from "lucide";
import type { JSX } from "nsh";
import { mount, signal, Text, View } from "nsh";

import { Icon } from "@/packages/ui";
import { Button, IconButton } from "@/packages/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/packages/ui/tooltip";

import { DemoPage } from "./kit";
import { desktop, Log, Panel, Split, ui, wide } from "./stage";

/** An icon button with a hint under or above it. */
function Tool(props: {
  icon: IconNode;
  label: string;
  hint: string;
  placement: "top" | "bottom";
  pinned: boolean;
  onPress: () => void;
  onOpenChange: (open: boolean, details: { reason: string }) => void;
}) {
  const hovered = signal(false);
  return (
    <View style={{ alignItems: "center", gap: 6 }}>
      <Tooltip
        open={props.pinned || hovered()}
        side={props.placement}
        sideOffset={8}
        collisionPadding={8}
        delay={400}
        onOpenChange={(next, details) => {
          hovered.set(next);
          props.onOpenChange(next, details);
        }}
      >
        <TooltipTrigger>
          <IconButton
            variant="secondary"
            accessibilityLabel={props.label}
            onPress={props.onPress}
            icon={props.icon}
          />
        </TooltipTrigger>
        <TooltipContent>{props.hint}</TooltipContent>
      </Tooltip>
      <Text style={{ fontSize: 11, color: ui().muted }}>{props.placement}</Text>
    </View>
  );
}

function App() {
  const events = signal<string[]>([]);
  const pressed = signal("—");
  const pinned = signal(false);
  const log = (name: string) => (open: boolean, details: { reason: string }) =>
    events.set(
      [`${name} ${open ? "shown" : "hidden"} · ${details.reason}`, ...events()].slice(0, 6),
    );

  const tools = (gap: number) => (
    <View style={{ flexDirection: "row", justifyContent: "center", gap }}>
      <Tool
        icon={Star}
        label="Star"
        hint="Add to favorites"
        placement="top"
        pinned={pinned()}
        onPress={() => pressed.set("Star")}
        onOpenChange={log("Star")}
      />
      <Tool
        icon={Share}
        label="Share"
        hint="Share with your team"
        placement="bottom"
        pinned={pinned()}
        onPress={() => pressed.set("Share")}
        onOpenChange={log("Share")}
      />
      <Tool
        icon={Trash}
        label="Delete"
        hint="Move to the trash"
        placement="top"
        pinned={pinned()}
        onPress={() => pressed.set("Delete")}
        onOpenChange={log("Delete")}
      />
    </View>
  );

  /** A tooltip of its own around a button, in the app's look (an element's `tooltip` prop takes
   * `tooltipBubble`). */
  const pin = (): JSX.Element => (
    <Tooltip style={wide() ? undefined : { flex: 1 }}>
      <TooltipTrigger>
        <Button variant="secondary" onPress={() => pinned.set(!pinned())}>
          {wide()
            ? pinned()
              ? "Unpin the tooltips"
              : "Pin the tooltips"
            : pinned()
              ? "Unpin"
              : "Pin"}
        </Button>
      </TooltipTrigger>
      <TooltipContent>Shows every tooltip without a pointer</TooltipContent>
    </Tooltip>
  );

  const onPress = (): JSX.Element => (
    <Panel title="onPress">
      <Text style={{ fontSize: 13, color: ui().text }}>{pressed()}</Text>
    </Panel>
  );

  const changes = (): JSX.Element => (
    <Log title="onOpenChange(open, { reason })" lines={events()} minHeight={130} />
  );

  return (
    <DemoPage title="Tooltip">
      <Text style={{ color: ui().muted }}>
        {desktop
          ? "Rest the pointer on a button; a click still presses it"
          : "Tooltips follow a pointer: pin them to see them here"}
      </Text>

      <If
        when={wide()}
        else={
          <>
            {/* The official's phone frame: the tools take the room the page leaves, centered. */}
            <View
              style={{
                flex: 1,
                minHeight: 200,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 28,
              }}
            >
              {tools(28)}
            </View>
            <View style={{ flexDirection: "row", gap: 8 }}>{pin()}</View>
            {onPress()}
            {changes()}
          </>
        }
      >
        <Split
          gap={14}
          inspector={
            <>
              {onPress()}
              {changes()}
            </>
          }
        >
          {tools(64)}
          <View style={{ flexDirection: "row", gap: 8 }}>{pin()}</View>
        </Split>
      </If>
    </DemoPage>
  );
}

mount(App);
