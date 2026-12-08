import { mount, signal, Text, View } from "nsh";

import { Checkbox } from "../../../packages/ui";

function Card(props: { label: string; detail: string }) {
  return (
    <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
      <Text>{props.label}</Text>
      <Text>{props.detail}</Text>
    </View>
  );
}

function App() {
  const on = signal(false);
  return (
    <View style={{ padding: 20, gap: 8, width: 360 }}>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Checkbox variant="tile" testID="tile-on" checked>
          <Card label="Photos" detail="2,418 items" />
        </Checkbox>
        <Checkbox
          variant="tile"
          testID="tile-off"
          checked={on()}
          onCheckedChange={(checked) => on.set(checked === true)}
        >
          <Card label="Videos" detail="Off until you pick it" />
        </Checkbox>
      </View>
      <Checkbox testID="plain" checked>
        <Text>Plain</Text>
      </Checkbox>
      <Text>{`on=${on()}`}</Text>
    </View>
  );
}

mount(App);
