// A menu whose Rename row makes a field that takes the keys: on the page, and in a dialog.
import { mount, signal, View } from "nsh";

import {
  Dialog,
  DialogContent,
  Input,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
} from "../../../packages/ui";

function App() {
  const editing = signal<"none" | "page" | "dialog">("none");
  const field = () => <Input testID="field" accessibilityLabel="Name" autoFocus defaultValue="" />;
  return (
    <View style={{ gap: 12, padding: 12 }}>
      <Menu>
        <MenuTrigger>Actions</MenuTrigger>
        <MenuContent>
          <MenuItem onSelect={() => editing.set("page")}>Rename here</MenuItem>
          <MenuItem onSelect={() => editing.set("dialog")}>Rename in a dialog</MenuItem>
        </MenuContent>
      </Menu>
      {editing() === "page" ? field() : null}
      <Dialog open={editing() === "dialog"}>
        <DialogContent accessibilityLabel="Rename">{field()}</DialogContent>
      </Dialog>
    </View>
  );
}

mount(App);
