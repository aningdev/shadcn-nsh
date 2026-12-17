import { mount, signal, Text, View } from "nsh";

import {
  Checkbox,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Field,
  Input,
} from "../../../packages/ui";

function App() {
  const open = signal(false);
  const tile = signal(false);
  return (
    <View style={{ padding: 16, gap: 12, width: 360 }}>
      <Text testID="state">{`open=${open()} tile=${tile()}`}</Text>
      <Collapsible open={open()} onOpenChange={(next) => open.set(next)}>
        <CollapsibleTrigger testID="touch-row">Row trigger</CollapsibleTrigger>
        <CollapsibleContent>
          <Text>Body</Text>
        </CollapsibleContent>
      </Collapsible>
      <Checkbox
        variant="tile"
        testID="touch-tile"
        checked={tile()}
        onCheckedChange={(next) => tile.set(next)}
      >
        <Text>Tile choice</Text>
      </Checkbox>
      <Field>
        <Input testID="touch-field" defaultValue="Ada" />
      </Field>
    </View>
  );
}

mount(App);
