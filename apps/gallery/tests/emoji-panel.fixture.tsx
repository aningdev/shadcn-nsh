import { mount, signal, Text } from "nsh";
import { Button as BaseButton } from "nsh/base";

import { EmojiPanel } from "../../../packages/ui";

function App() {
  const recent = signal<string[]>([]);
  return (
    <>
      <BaseButton onPress={() => recent.set(["👍"])}>
        <Text>Add recent</Text>
      </BaseButton>
      <EmojiPanel
        testID="emoji-panel"
        accessibilityLabel="Pick an emoji"
        recent={recent()}
        onSelect={() => {}}
      />
      <Text>emoji panel</Text>
    </>
  );
}

mount(App);
