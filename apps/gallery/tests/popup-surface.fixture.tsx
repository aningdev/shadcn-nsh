import { selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import { ALL_THEMES } from "../../../packages/theme/themes/index";
import {
  Button,
  Popover,
  PopoverContent,
  PopoverPanel,
  PopoverTrigger,
} from "../../../packages/ui";

// The panel an app draws itself beside the panel `PopoverContent` draws: they are the same look
// (fill, edge, corners, shadow and spacing).
function App() {
  return (
    <View style={{ padding: 8, gap: 8, width: 420, height: 360 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
        <Each of={ALL_THEMES} key={(theme) => theme.id}>
          {(theme) => (
            <Button
              testID={`select-${theme().id}`}
              variant="ghost"
              onPress={() => selectTheme(theme())}
            >
              {theme().id}
            </Button>
          )}
        </Each>
      </View>
      <Popover open={true}>
        <PopoverTrigger testID="trigger">Open</PopoverTrigger>
        <PopoverContent testID="content-panel">
          <Text>Popover content</Text>
        </PopoverContent>
      </Popover>
      <PopoverPanel testID="own-panel">
        <Text>Own panel</Text>
      </PopoverPanel>
    </View>
  );
}

mount(App);
