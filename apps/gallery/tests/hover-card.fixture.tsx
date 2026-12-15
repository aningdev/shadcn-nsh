// Gallery fixture for hover-card: the pointer opens it after `openDelay` and Escape closes it, a
// trigger of the app's own is the trigger itself, a disabled one keeps it shut, and the open flag
// the app owns wins. A press-opened `Popover` sits beside them for contrast.
import { mount, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../../packages/ui";

function App() {
  const changes = signal(0);
  const last = signal("");
  const off = signal(false);
  const pinned = signal(false);
  return (
    <View>
      <Text>{() => `changes ${changes()}`}</Text>
      <Text>{`last=${last()}`}</Text>
      <BaseButton onPress={() => off.set(true)}>
        <Text>Flip</Text>
      </BaseButton>
      <BaseButton onPress={() => pinned.set(!pinned())}>
        <Text>Pin</Text>
      </BaseButton>
      <HoverCard
        openDelay={0}
        onOpenChange={(open, details) => {
          changes.set(changes() + 1);
          last.set(`${open} ${details.reason} ${details.source ?? "none"}`);
        }}
      >
        <HoverCardTrigger>Open A</HoverCardTrigger>
        <HoverCardContent testID="card-a">
          <Text>Body A</Text>
        </HoverCardContent>
      </HoverCard>
      <HoverCard openDelay={0}>
        <HoverCardTrigger>
          <View role="button" accessibilityLabel="Open B">
            <Text>Open B</Text>
          </View>
        </HoverCardTrigger>
        <HoverCardContent testID="card-b">
          <Text>Body B</Text>
        </HoverCardContent>
      </HoverCard>
      <HoverCard openDelay={0}>
        <HoverCardTrigger disabled={off()}>Open C</HoverCardTrigger>
        <HoverCardContent testID="card-c">
          <Text>Body C</Text>
        </HoverCardContent>
      </HoverCard>
      <HoverCard open={pinned()} openDelay={0}>
        <HoverCardTrigger>Open D</HoverCardTrigger>
        <HoverCardContent testID="card-d">
          <Text>Body D</Text>
        </HoverCardContent>
      </HoverCard>
      <Popover>
        <PopoverTrigger>Press E</PopoverTrigger>
        <PopoverContent>
          <Text>Body E</Text>
        </PopoverContent>
      </Popover>
    </View>
  );
}

mount(App);
