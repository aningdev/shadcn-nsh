// A toggle without a `variant` is a `ghost` toggle: bare while off, the chosen ground while on.
import { mount, View } from "nsh";

import { Toggle } from "../../../packages/ui";

function App() {
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <Toggle testID="implicit-off" style={{ alignSelf: "flex-start" }}>
        {"implicit off"}
      </Toggle>
      <Toggle variant="ghost" testID="ghost-off" style={{ alignSelf: "flex-start" }}>
        {"ghost off"}
      </Toggle>
      <Toggle variant="outline" testID="outline-off" style={{ alignSelf: "flex-start" }}>
        {"outline off"}
      </Toggle>
      <Toggle pressed testID="implicit-on" style={{ alignSelf: "flex-start" }}>
        {"implicit on"}
      </Toggle>
      <Toggle variant="ghost" pressed testID="ghost-on" style={{ alignSelf: "flex-start" }}>
        {"ghost on"}
      </Toggle>
    </View>
  );
}

mount(App);
