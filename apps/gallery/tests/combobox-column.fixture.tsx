import { mount, View } from "nsh";

import { Combobox, ComboboxContent, ComboboxItem, ComboboxTrigger } from "../../../packages/ui";

function App() {
  return (
    <View style={{ padding: 12, alignItems: "flex-start" }}>
      <View testID="column" style={{ width: 200 }}>
        <Combobox size="lg" placeholder="Pick a reviewer" defaultValue="ada">
          <ComboboxTrigger />
          <ComboboxContent testID="field">
            <ComboboxItem value="ada">Ada</ComboboxItem>
          </ComboboxContent>
        </Combobox>
      </View>
    </View>
  );
}

mount(App);
