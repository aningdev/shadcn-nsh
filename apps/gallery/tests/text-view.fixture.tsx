// The text view's streaming caret: `streamingCaret` on a streaming document, and the caret part on
// its own (a reply that has not started).
import { mount, View } from "nsh";

import { TextView, TextViewCaret } from "../../../packages/ui/text-view";

function App() {
  return (
    <View style={{ width: 360, padding: 12, gap: 8 }}>
      <TextView
        testID="streaming"
        markdown="A reply"
        options={{ streaming: true }}
        streamingCaret
      />
      <TextView testID="still" markdown="A reply" options={{ streaming: true }} />
      <TextView
        testID="no-caret"
        markdown="A reply"
        options={{ streaming: true }}
        streamingCaret={false}
      />
      <View style={{ flexDirection: "row", alignItems: "center", height: 22 }}>
        <TextViewCaret testID="alone" />
      </View>
    </View>
  );
}

mount(App);
