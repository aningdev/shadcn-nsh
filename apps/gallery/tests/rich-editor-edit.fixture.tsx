import { mount, signal, Text, View } from "nsh";

import {
  Button,
  command,
  createRichEditor,
  RichEditor,
  StarterKit,
  Toggle,
} from "../../../packages/ui";

// A document, a heading toggle and a bold toggle on its session, and the markdown it holds.
function App() {
  const session = createRichEditor({
    extensions: [StarterKit],
    content: "Plain\n",
    format: "markdown",
  });
  const source = signal(session.getMarkdown());
  const revision = signal(session.revision);
  session.on("revision", ({ revision: next }) => {
    revision.set(next);
    source.set(session.getMarkdown());
  });
  const heading = () => (void revision(), session.isActive("heading", { level: 2 }));
  return (
    <View style={{ padding: 12, gap: 8 }}>
      <RichEditor
        editor={session}
        accessibilityLabel="Document"
        style={{ width: 480, height: 160 }}
      />
      <Toggle
        pressed={heading()}
        onPressedChange={() => {
          session.run(command("toggleHeading", { level: 2 }));
          session.focus();
        }}
      >
        Heading
      </Toggle>
      <Button
        onPress={() => {
          session.run(command("selectAll"));
          session.run(command("toggleBold"));
        }}
      >
        Bold all
      </Button>
      <Text>{`md=${JSON.stringify(source())}`}</Text>
      <Text>{`h2=${heading()}`}</Text>
    </View>
  );
}

mount(App);
