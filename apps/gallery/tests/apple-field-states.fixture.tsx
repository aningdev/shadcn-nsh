import { selectTheme } from "@shadcn-nsh/theme";
import { mount, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import { Field, FieldLabel, Input } from "../../../packages/ui";

/** Apple's system field in its rest, hovered and keyboard-focused states. */
function App() {
  selectTheme(apple);
  return (
    <View style={{ padding: 20, gap: 16 }}>
      <Field>
        <FieldLabel>Name</FieldLabel>
        <Input testID="input" defaultValue="Ada" />
      </Field>
    </View>
  );
}

mount(App);
