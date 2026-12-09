// A button family's ink and weight are classes on the control — plain, and under `selected:`,
// `aria-pressed:` and `disabled:` — so an app's own class restyles the label and the look's colour
// is never a style the app has to beat. The open fill is an `aria-expanded:` class for the same
// reason.
import { mount, View } from "nsh";

import { Button, Toggle } from "../../../packages/ui";

function App() {
  return (
    <View style={{ padding: 12, gap: 8, flexDirection: "row", flexWrap: "wrap" }}>
      <Button testID="plain">Ink plain</Button>
      <Button testID="ink-over" class="text-destructive">
        Ink over
      </Button>
      <Button testID="selected-ink-on" selected class="selected:text-destructive">
        Ink on
      </Button>
      <Button testID="disabled-ink" disabled>
        Dimmer
      </Button>
      <Button testID="disabled-ink-over" disabled class="disabled:text-destructive">
        Dim over
      </Button>
      <Button testID="secondary">Fill closed</Button>
      <Button testID="secondary-ref" variant="secondary" class="bg-destructive">
        Fill reference
      </Button>
      <Button testID="expanded" variant="secondary" expanded>
        Fill open
      </Button>
      <Button
        testID="expanded-over"
        variant="secondary"
        expanded
        class="aria-expanded:bg-destructive"
      >
        Fill open over
      </Button>
      <Toggle testID="toggle-off">Toggle off</Toggle>
      <Toggle testID="toggle-on" pressed>
        Toggle on
      </Toggle>
      <Toggle testID="toggle-over" pressed class="aria-pressed:text-destructive">
        Toggle over
      </Toggle>
    </View>
  );
}

mount(App);
