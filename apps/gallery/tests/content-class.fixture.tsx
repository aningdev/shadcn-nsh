// The content family's look is classes: a bubble's fill and ink follow the app's `class`, a trace
// line's busy state class applies only while it is busy, and `style` still wins over both.
import { colors } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import {
  Bubble,
  BubbleContent,
  BubbleText,
  Trace,
  TraceLine,
  TraceTitle,
} from "../../../packages/ui";

function App() {
  return (
    <View class="bg-background gap-2">
      {/* What the theme's own classes resolve to, for the test to compare against. */}
      <View testID="ref-destructive" class="bg-destructive" style={{ width: 8, height: 8 }} />
      <Text testID="ref-ink" class="text-destructive">
        Ink
      </Text>

      <Bubble>
        <BubbleContent testID="bubble-plain">
          <BubbleText>Plain bubble</BubbleText>
        </BubbleContent>
      </Bubble>
      <Bubble>
        <BubbleContent testID="bubble-over" class="bg-destructive">
          <BubbleText>App fill</BubbleText>
        </BubbleContent>
      </Bubble>
      <Bubble variant="tinted">
        <BubbleContent testID="bubble-tinted">
          <BubbleText>Tinted</BubbleText>
        </BubbleContent>
      </Bubble>
      <Bubble variant="tinted">
        <BubbleContent testID="bubble-tinted-over" class="bg-destructive">
          <BubbleText>Tinted, app fill</BubbleText>
        </BubbleContent>
      </Bubble>
      <Bubble>
        <BubbleContent
          testID="bubble-styled"
          class="bg-destructive"
          style={{ backgroundColor: colors.accent }}
        >
          <BubbleText>Styled</BubbleText>
        </BubbleContent>
      </Bubble>
      <Bubble>
        <BubbleContent testID="bubble-styled-ref" style={{ backgroundColor: colors.accent }}>
          <BubbleText>Styled ref</BubbleText>
        </BubbleContent>
      </Bubble>

      <Bubble>
        <BubbleContent>
          <BubbleText testID="ink-plain">Plain ink</BubbleText>
        </BubbleContent>
      </Bubble>
      <Bubble>
        <BubbleContent>
          <BubbleText testID="ink-over" class="text-destructive">
            App ink
          </BubbleText>
        </BubbleContent>
      </Bubble>

      {/* A state class applies only in its state: a running trace line is busy. */}
      <View testID="ref-busy" class="bg-destructive" style={{ width: 8, height: 8 }} />
      <Trace>
        <TraceLine status="running" testID="line-busy" class="aria-busy:bg-destructive">
          <TraceTitle>Busy</TraceTitle>
        </TraceLine>
        <TraceLine testID="line-idle" class="aria-busy:bg-destructive">
          <TraceTitle>Idle</TraceTitle>
        </TraceLine>
      </Trace>
    </View>
  );
}

mount(App);
