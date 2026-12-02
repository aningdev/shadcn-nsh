import { mount, View } from "nsh";

import { Bubble, BubbleContent, BubbleReactions, BubbleText } from "../../../packages/ui";

function App() {
  return (
    <View style={{ padding: 12, gap: 10, width: 320 }}>
      <Bubble testID="default" variant="default" align="end">
        <BubbleContent testID="default-content">On my way</BubbleContent>
        <BubbleReactions testID="reactions" accessibilityLabel="Two reactions" role="group">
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
    </View>
  );
}

mount(App);
