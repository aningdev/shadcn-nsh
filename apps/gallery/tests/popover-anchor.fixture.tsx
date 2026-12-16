import { mount, signal, Text, View, type ViewRef } from "nsh";

import { Popover, PopoverContent, PopoverTrigger } from "../../../packages/ui";

function App() {
  const anchor = signal<ViewRef | null>(null);
  return (
    <View style={{ paddingTop: 120, paddingStart: 220, width: 360, height: 420 }}>
      <View testID="anchor" ref={(view) => anchor.set(view)} style={{ width: 96, height: 32 }}>
        <Text>Anchor target</Text>
      </View>
      <View style={{ paddingTop: 180, paddingStart: 160 }}>
        <Popover>
          <PopoverTrigger testID="anchor-open">More</PopoverTrigger>
          <PopoverContent
            testID="anchored-panel"
            anchor={anchor()}
            side="bottom"
            align="start"
            sideOffset={8}
            compact
          >
            <Text>Anchored body</Text>
          </PopoverContent>
        </Popover>
      </View>
    </View>
  );
}

mount(App);
