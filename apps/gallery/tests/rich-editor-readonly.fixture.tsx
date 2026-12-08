import { mount, signal, Text, View } from "nsh";

import { createRichEditor, RichEditor, StarterKit } from "../../../packages/ui";

// A document read, not written: `readOnly` is base's `editable: false`.
function App() {
  const session = createRichEditor({
    extensions: [StarterKit],
    content: "Plain\n",
    format: "markdown",
  });
  const source = signal(session.getMarkdown());
  session.on("revision", () => source.set(session.getMarkdown()));
  return (
    <View style={{ padding: 12, gap: 8 }}>
      <RichEditor
        editor={session}
        readOnly
        accessibilityLabel="Locked document"
        style={{ width: 480, height: 160 }}
      />
      <Text>{`md=${JSON.stringify(source())}`}</Text>
    </View>
  );
}

mount(App);
