import { mount, signal, Text, View } from "nsh";

import {
  Bubble,
  BubbleButton,
  BubbleContent,
  BubbleLink,
  BubbleReactions,
  BubbleText,
} from "../../../packages/ui";

function App() {
  const pressed = signal(0);
  return (
    <View style={{ padding: 12, gap: 10, width: 320 }}>
      <Bubble testID="default" variant="default" align="end">
        <BubbleContent testID="default-content">On my way</BubbleContent>
        <BubbleReactions testID="reactions" accessibilityLabel="Two reactions">
          👍 2
        </BubbleReactions>
      </Bubble>
      <Bubble testID="tinted" variant="tinted">
        <BubbleContent>
          <BubbleText>Tinted note</BubbleText>
        </BubbleContent>
      </Bubble>
      <Bubble testID="outline" variant="outline">
        <BubbleContent testID="outline-content">Outline</BubbleContent>
      </Bubble>
      <Bubble testID="ghost" variant="ghost">
        <BubbleContent testID="ghost-content">A full-width ghost</BubbleContent>
      </Bubble>
      <Bubble testID="tail" variant="muted">
        <BubbleContent testID="tail-content" tail>
          A tail
        </BubbleContent>
      </Bubble>
      <Bubble testID="reply" variant="muted" align="end">
        <BubbleButton
          testID="reply-button"
          accessibilityLabel="Reply: I forgot my password"
          onPress={() => pressed.update((n) => n + 1)}
        >
          I forgot my password
        </BubbleButton>
      </Bubble>
      <Bubble testID="link" variant="muted" align="end">
        <BubbleLink
          testID="link-button"
          accessibilityLabel="Open the tide table"
          href="https://example.com/tide"
        >
          The tide table
        </BubbleLink>
      </Bubble>
      <Text testID="pressed">{`pressed=${pressed()}`}</Text>
    </View>
  );
}

mount(App);
