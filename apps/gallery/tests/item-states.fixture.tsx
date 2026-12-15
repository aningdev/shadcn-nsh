// A chosen listbox row keeps its selected fill while a combobox option highlights in every palette,
// and an unchosen row and a plain Item stay clear.
// Derived from NSH examples/nsh-gallery-ui (Apache-2.0, © Longbridge); modified. See NOTICE.
import { selectTheme } from "@shadcn-nsh/theme";
import { mount, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import nshGallery from "../../../packages/theme/themes/nsh-gallery/index";
import {
  Button,
  Combobox,
  ComboboxContent,
  ComboboxItem,
  ComboboxTrigger,
  Item,
  ItemContent,
  ItemGroup,
  ItemTitle,
  Listbox,
  ListboxItem,
} from "../../../packages/ui";

function App() {
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <Button onPress={() => selectTheme(nshGallery)}>Gallery palette</Button>
      <Button onPress={() => selectTheme(apple)}>Apple palette</Button>
      <ItemGroup accessibilityLabel="Inbox">
        <Item testID="item-plain">
          <ItemContent>
            <ItemTitle>Plain</ItemTitle>
          </ItemContent>
        </Item>
      </ItemGroup>
      <Listbox accessibilityLabel="Frameworks" defaultValue="react">
        <ListboxItem value="react" testID="list-selected">
          <ItemContent>
            <ItemTitle>React</ItemTitle>
          </ItemContent>
        </ListboxItem>
        <ListboxItem value="vue" testID="list-plain">
          <ItemContent>
            <ItemTitle>Vue</ItemTitle>
          </ItemContent>
        </ListboxItem>
      </Listbox>
      <Combobox multiple defaultValue={["react"]}>
        <ComboboxTrigger testID="combo" />
        <ComboboxContent accessibilityLabel="Framework">
          <ComboboxItem value="react">Combo React</ComboboxItem>
          <ComboboxItem value="vue">Combo Vue</ComboboxItem>
        </ComboboxContent>
      </Combobox>
    </View>
  );
}

mount(App);
