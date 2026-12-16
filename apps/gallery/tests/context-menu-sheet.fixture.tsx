import { mount, Text, View } from "nsh";

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "../../../packages/ui";

function App() {
  return (
    <View style={{ padding: 12 }}>
      <ContextMenu>
        <ContextMenuTrigger>
          <View testID="context-area" style={{ width: 180, padding: 12 }}>
            <Text>Context area</Text>
          </View>
        </ContextMenuTrigger>
        <ContextMenuContent
          presentation="sheet"
          grabberContent={<Text testID="context-grip">Grip marker</Text>}
        >
          <ContextMenuItem value="copy">
            <Text>Copy context row</Text>
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    </View>
  );
}

mount(App);
