import { mount, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import { Message, MessageAvatar, MessageContent } from "../../../packages/ui";

function App() {
  const swapped = signal(false);
  return (
    <View style={{ padding: 12, gap: 8 }}>
      <BaseButton onPress={() => swapped.set(!swapped())}>
        <Text>Swap</Text>
      </BaseButton>
      <Message testID="kind-message">
        <MessageAvatar testID="kind-avatar" style={{ width: 160 }}>
          {swapped() ? <Text>Other avatar</Text> : <Text>Element avatar</Text>}
        </MessageAvatar>
        <MessageContent>
          <Text>Avatar body</Text>
        </MessageContent>
      </Message>
    </View>
  );
}

mount(App);
