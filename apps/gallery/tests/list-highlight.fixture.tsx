// The list highlight takes the active palette's own color, and a card dialog stays centered even
// when the app adds its margins.
// Derived from NSH examples/nsh-gallery-ui (Apache-2.0, © Longbridge); modified. See NOTICE.
import { selectTheme } from "@shadcn-nsh/theme";
import { mount, signal, Text, View } from "nsh";
import type { CommandItem, TreeItem } from "nsh/base";

import apple from "../../../packages/theme/themes/apple/index";
import nshGallery from "../../../packages/theme/themes/nsh-gallery/index";
import {
  Button,
  Card,
  Combobox,
  ComboboxContent,
  ComboboxItem,
  ComboboxTrigger,
  Command,
  Dialog,
  DialogContent,
  DialogTrigger,
  ItemContent,
  ItemTitle,
  Listbox,
  ListboxItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Tree,
} from "../../../packages/ui";

const items: CommandItem[] = [
  { id: "one", label: "First command" },
  { id: "two", label: "Second command" },
];

const drawn: TreeItem[] = [{ id: "own", label: "own row" }];

const files: TreeItem[] = [
  { id: "src", label: "src" },
  { id: "notes", label: "notes.txt" },
];

function App() {
  const hi = signal("none");
  const open = signal(false);
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <Button onPress={() => selectTheme(apple)}>Apple palette</Button>
      <Button onPress={() => selectTheme(nshGallery)}>Gallery palette</Button>
      <Command
        testID="palette"
        items={items}
        autoFocus
        accessibilityLabel="Commands"
        searchAccessibilityLabel="Search commands"
        onHighlightChange={({ highlighted }) => hi.set(highlighted ?? "none")}
        style={{ width: 280, height: 200 }}
      />
      <Combobox multiple defaultValue={["react"]}>
        <ComboboxTrigger testID="combo" />
        <ComboboxContent accessibilityLabel="Framework">
          <ComboboxItem value="react">React</ComboboxItem>
          <ComboboxItem value="vue">Vue</ComboboxItem>
        </ComboboxContent>
      </Combobox>
      <Select defaultValue="pear">
        <SelectTrigger testID="select" accessibilityLabel="Fruit">
          <SelectValue placeholder="Fruit" />
        </SelectTrigger>
        <SelectContent listAccessibilityLabel="Fruit">
          <SelectItem value="pear">Pear</SelectItem>
          <SelectItem value="plum">Plum</SelectItem>
        </SelectContent>
      </Select>
      <Tree
        testID="tree"
        accessibilityLabel="Files"
        items={files}
        defaultSelected="src"
        style={{ width: 240, height: 120 }}
      />
      <Tree
        accessibilityLabel="App rows"
        items={drawn}
        defaultSelected="own"
        renderItem={(entry) => <Text>{entry.label}</Text>}
        style={{ width: 240, height: 48 }}
      />
      <Listbox accessibilityLabel="Frameworks" defaultValue="react">
        <ListboxItem value="react" testID="list-selected">
          <ItemContent>
            <ItemTitle>React selected</ItemTitle>
          </ItemContent>
        </ListboxItem>
        <ListboxItem value="vue">
          <ItemContent>
            <ItemTitle>Vue selected</ItemTitle>
          </ItemContent>
        </ListboxItem>
      </Listbox>
      <Card testID="card-probe" style={{ width: 240, height: 48 }} />
      <Dialog open={open()} onOpenChange={(next) => open.set(next)}>
        <DialogTrigger>Open palette dialog</DialogTrigger>
        <DialogContent
          testID="palette-dialog"
          boxStyle={{ marginHorizontal: 12, marginTop: 12 }}
          style={{ padding: 0, gap: 0 }}
        >
          <View testID="dialog-probe" style={{ height: 2, alignSelf: "stretch" }} />
          <Text>Dialog body</Text>
        </DialogContent>
      </Dialog>
      <Text>hi={hi()}</Text>
    </View>
  );
}

mount(App);
