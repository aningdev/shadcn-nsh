import { mount, signal, Text, View } from "nsh";

import { Button } from "../../../packages/ui/button";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "../../../packages/ui/trace";

function App() {
  const running = signal(true);
  const pressed = signal(0);
  const locked = signal(true);
  return (
    <View>
      <Trace>
        <TraceCollapsible>
          <TraceCollapsibleTrigger accessibilityLabel="Thought trigger">
            <TraceLine>
              <TraceIcon>
                <Text>◆</Text>
              </TraceIcon>
              <TraceTitle>Thought for</TraceTitle>
              <TraceDescription>3 s</TraceDescription>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent>The tide is low at noon.</TraceCollapsibleContent>
        </TraceCollapsible>
        <TraceCollapsible>
          <TraceCollapsibleTrigger accessibilityLabel="Locked trigger" disabled={locked()}>
            <TraceLine>
              <TraceTitle>Locked step</TraceTitle>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent>Unlocked details.</TraceCollapsibleContent>
        </TraceCollapsible>
        <TraceLine status={running() ? "running" : undefined}>
          <TraceIcon>
            <Text>★</Text>
          </TraceIcon>
          <TraceTitle>Run code</TraceTitle>
        </TraceLine>
        <TraceLine status="pending" onPress={() => pressed.set(pressed() + 1)}>
          <TraceTitle>Queued call</TraceTitle>
        </TraceLine>
      </Trace>
      <Button onPress={() => running.set(false)}>Finish</Button>
      <Button onPress={() => locked.set(!locked())}>Toggle lock</Button>
      <Text>{`pressed ${pressed()}`}</Text>
    </View>
  );
}

mount(App);
