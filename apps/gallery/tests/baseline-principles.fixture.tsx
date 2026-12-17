import { mount, signal, Text, View } from "nsh";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../packages/ui";

function Choice(props: { name: string; testID: string; onPick: (value: string) => void }) {
  return (
    <View style={{ gap: 4 }}>
      <Text>{props.name}</Text>
      <Select onValueChange={(value) => props.onPick(value ?? "")}>
        <SelectTrigger testID={props.testID} accessibilityLabel={props.name}>
          <SelectValue placeholder="Pick a fruit" />
        </SelectTrigger>
        <SelectContent listAccessibilityLabel={props.name}>
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="banana">Banana</SelectItem>
          <SelectItem value="cherry">Cherry</SelectItem>
        </SelectContent>
      </Select>
    </View>
  );
}

function App() {
  const pointer = signal("");
  const keyboard = signal("");
  const touch = signal("");
  return (
    <View style={{ padding: 12, gap: 12 }}>
      <Choice name="Pointer" testID="pointer" onPick={(value) => pointer.set(value)} />
      <Choice name="Keyboard" testID="keyboard" onPick={(value) => keyboard.set(value)} />
      <Choice name="Touch" testID="touch" onPick={(value) => touch.set(value)} />
      <Text>{`pointer=${pointer()}`}</Text>
      <Text>{`keyboard=${keyboard()}`}</Text>
      <Text>{`touch=${touch()}`}</Text>
    </View>
  );
}

mount(App);
