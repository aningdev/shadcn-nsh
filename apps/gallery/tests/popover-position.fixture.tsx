import { mount, Text, View } from "nsh";

import { Popover, PopoverContent, PopoverTrigger } from "../../../packages/ui";

function App() {
  return (
    <View style={{ paddingTop: 200, paddingStart: 40, gap: 320 }}>
      <Popover>
        <PopoverTrigger testID="top-start">Top start</PopoverTrigger>
        <PopoverContent testID="top-start-panel" side="top" align="start" sideOffset={6} compact>
          <Text>Top start body</Text>
        </PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger testID="bottom-end">Bottom end</PopoverTrigger>
        <PopoverContent testID="bottom-end-panel" side="bottom" align="end" sideOffset={10} compact>
          <Text>Bottom end body</Text>
        </PopoverContent>
      </Popover>
      <View style={{ alignItems: "flex-end" }}>
        <Popover>
          <PopoverTrigger testID="padded">Padded</PopoverTrigger>
          <PopoverContent
            testID="padded-panel"
            side="bottom"
            align="end"
            collisionPadding={40}
            compact
          >
            <Text>Padded body</Text>
          </PopoverContent>
        </Popover>
      </View>
    </View>
  );
}

mount(App);
