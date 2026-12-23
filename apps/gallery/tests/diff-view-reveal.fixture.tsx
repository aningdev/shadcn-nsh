import { mount, signal, Text, View } from "nsh";

import { Button, DiffView, type DiffViewRef, type DiffVisibleRange } from "../../../packages/ui";

const oldText = Array.from({ length: 300 }, (_, index) => `line ${index + 1}`).join("\n");
const newText = Array.from({ length: 300 }, (_, index) =>
  index === 150 ? `changed line ${index + 1}` : `line ${index + 1}`,
).join("\n");

/* The first and last lines in view on each side, or `none` for an empty side. */
function shown(range: DiffVisibleRange): string {
  const side = (lines: DiffVisibleRange["old"]) =>
    lines.length === 0 ? "none" : `${lines[0]!.start}-${lines[lines.length - 1]!.end}`;
  return `${side(range.old)}|${side(range.new)}`;
}

function App() {
  const diff = signal<DiffViewRef | undefined>(undefined);
  const visible = signal("none");
  const readResult = signal("none");
  const read = async () => {
    const range = await diff()?.visibleRange();
    if (range !== undefined) readResult.set(shown(range));
  };
  return (
    <View style={{ padding: 12, gap: 8 }}>
      <DiffView
        ref={(value) => diff.set(value)}
        layout="unified"
        oldValue={oldText}
        newValue={newText}
        style={{ width: 280, height: 120 }}
        onVisibleRangeChange={(event) => visible.set(shown(event.visibleRange))}
      />
      <Text>{`visible=${visible()}`}</Text>
      <Text>{`read=${readResult()}`}</Text>
      <Button onPress={read}>Read visible range</Button>
      <Button
        onPress={() => diff()?.revealLine("new", 150, { vertical: "start", animated: false })}
      >
        Reveal line
      </Button>
    </View>
  );
}

mount(App);
