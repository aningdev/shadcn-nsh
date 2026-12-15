import { mount, signal, Text, View, type ViewRef } from "nsh";

import { Button } from "../../../packages/ui/button";
import { Checkbox } from "../../../packages/ui/checkbox";
import { listRow, RowDivider, RowGroup, RowLabel } from "../../../packages/ui/lib/rows";

function Row(props: { id: string; label: string; lit?: () => boolean }) {
  const row = listRow({ lit: props.lit });
  return (
    <Checkbox testID={`row-${props.id}`} {...row}>
      <RowDivider row={row} testID={`divider-${props.id}`} />
      <RowLabel label={props.label} />
    </Checkbox>
  );
}

function FocusRow() {
  const row = listRow();
  const target = signal<ViewRef | null>(null);
  return (
    <View testID="row-focus" focusable ref={(view) => target.set(view)} {...row}>
      <RowDivider row={row} testID="divider-focus" />
      <RowLabel label="Focus" />
      <Button testID="focus-row" onPress={() => target()?.focus()}>
        Focus row
      </Button>
    </View>
  );
}

function App() {
  const second = signal(false);
  return (
    <View style={{ padding: 20, width: 320, gap: 12 }}>
      <Checkbox
        testID="lit-row"
        checked={second()}
        onCheckedChange={(checked) => second.set(checked)}
        accessibilityLabel="Light the second row"
      >
        <Text>Light the second row</Text>
      </Checkbox>
      <RowGroup>
        <Row id="one" label="One" />
        <Row id="two" label="Two" lit={() => second()} />
        <Row id="three" label="Three" />
        <FocusRow />
      </RowGroup>
    </View>
  );
}

mount(App);
