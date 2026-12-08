// A choice control's look is classes, so the app's own `class` — and its state variants — restyle
// it where it is used, and `style` still wins over both.
import { mount, View } from "nsh";

import { Checkbox, Switch } from "../../../packages/ui";

function App() {
  return (
    <View style={{ padding: 12, gap: 8 }}>
      <Switch testID="sw-plain">Plain</Switch>
      <Switch testID="sw-ink" class="text-destructive">
        Ink
      </Switch>
      <Switch testID="sw-faded" class="opacity-[0.4]">
        Faded
      </Switch>
      <Switch testID="sw-styled" class="opacity-[0.4]" style={{ opacity: 1 }}>
        Styled
      </Switch>
      <Checkbox testID="cb-plain">C plain</Checkbox>
      <Checkbox testID="cb-ink" class="text-destructive">
        C ink
      </Checkbox>
      <Checkbox testID="cb-invalid" class="aria-invalid:text-destructive" invalid>
        C invalid
      </Checkbox>
      <Checkbox testID="cb-invalid-off" class="aria-invalid:text-destructive">
        C valid
      </Checkbox>
    </View>
  );
}

mount(App);
