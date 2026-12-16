import { mount, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "../../../packages/ui";

function App() {
  const changes = signal(0);
  const off = signal(false);
  const pinned = signal(false);
  const picked = signal("none");
  const why = signal("");
  return (
    <View>
      <Text>changes {() => changes()}</Text>
      <Text>picked {() => picked()}</Text>
      <Text>{`why=${why()}`}</Text>
      <BaseButton onPress={() => off.set(true)}>
        <Text>Flip</Text>
      </BaseButton>
      <ContextMenu disabled={off()} onOpenChange={() => changes.set(changes() + 1)}>
        <ContextMenuTrigger>
          <View style={{ width: 160, padding: 12 }}>
            <Text>Area</Text>
          </View>
        </ContextMenuTrigger>
        <ContextMenuContent onAction={(value) => picked.set(value)}>
          <ContextMenuCheckboxItem
            value="pin"
            checked={pinned()}
            onCheckedChange={(next, details) => {
              pinned.set(next);
              why.set(`${details.reason} ${details.source ?? "none"}`);
            }}
          >
            <Text>Pin</Text>
          </ContextMenuCheckboxItem>
          <ContextMenuItem value="copy">
            <Text>Copy</Text>
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    </View>
  );
}

mount(App);
