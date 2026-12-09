// A context menu needs an uncovered trigger: the side-by-side `menus-class.fixture.tsx` holds a menu
// open over its rows, so the context menu is a fixture of its own.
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
          <View testID="area" style={{ padding: 12 }}>
            <Text>Area</Text>
          </View>
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem testID="ctx-plain">Plain row</ContextMenuItem>
          <ContextMenuItem testID="ctx-over" class="bg-destructive">
            Over row
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    </View>
  );
}

mount(App);
