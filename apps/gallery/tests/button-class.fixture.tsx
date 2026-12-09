// A button's look is classes, so the app's own `class` (and its state variants) restyle it where
// it is used, and `style` still wins over both.
import { colors } from "@shadcn-nsh/theme";
import { Plus } from "lucide";
import { mount, View } from "nsh";

import { Button, IconButton, RoundButton, Toggle } from "../../../packages/ui";

function App() {
  return (
    <View style={{ padding: 12, gap: 8, flexDirection: "row", flexWrap: "wrap" }}>
      <Button testID="plain">Plain</Button>
      <Button testID="secondary" variant="secondary">
        Secondary
      </Button>
      <Button testID="disabled-plain" disabled>
        Disabled
      </Button>
      <Button testID="ghost" variant="ghost">
        Ghost
      </Button>
      <Button testID="disabled-ghost" variant="ghost" disabled>
        Disabled ghost
      </Button>
      <Button testID="over" class="bg-destructive">
        Over
      </Button>
      <Button testID="selected-rule-on" selected class="selected:bg-destructive">
        On
      </Button>
      <Button testID="selected-rule-off" class="selected:bg-destructive">
        Off
      </Button>
      <Button testID="selected-plain" selected>
        Chosen
      </Button>
      <Button testID="styled" class="bg-destructive" style={{ backgroundColor: colors.accent }}>
        Styled
      </Button>
      <Button testID="styled-ref" style={{ backgroundColor: colors.accent }}>
        Ref
      </Button>
      <IconButton testID="icon" variant="secondary" icon={Plus} accessibilityLabel="Add" />
      <IconButton
        testID="icon-selected"
        variant="secondary"
        selected
        icon={Plus}
        accessibilityLabel="Add chosen"
      />
      <IconButton
        testID="icon-selected-over"
        variant="secondary"
        selected
        icon={Plus}
        accessibilityLabel="Add chosen over"
        class="selected:bg-destructive"
      />
      <Toggle testID="toggle-on" pressed text>
        On
      </Toggle>
      <Toggle testID="toggle-on-over" pressed text class="aria-pressed:bg-destructive">
        On over
      </Toggle>
      <IconButton
        testID="icon-over"
        variant="secondary"
        icon={Plus}
        accessibilityLabel="Add more"
        class="bg-destructive"
      />
      <RoundButton testID="round" icon={Plus} accessibilityLabel="Round" />
      <RoundButton
        testID="round-over"
        icon={Plus}
        accessibilityLabel="Round over"
        class="bg-destructive"
      />
    </View>
  );
}

mount(App);
