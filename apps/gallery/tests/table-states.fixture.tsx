// A selected table row takes a highlighted list option's fill in every palette, and an unselected
// row stays clear.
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
  Table,
  TableBody,
  TableCell,
  TableRow,
} from "../../../packages/ui";

function App() {
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <Button onPress={() => selectTheme(nshGallery)}>Gallery palette</Button>
      <Button onPress={() => selectTheme(apple)}>Apple palette</Button>
      <Table accessibilityLabel="Rows">
        <TableBody>
          <TableRow testID="row-selected" selected>
            <TableCell>Selected</TableCell>
          </TableRow>
          <TableRow testID="row-plain">
            <TableCell>Plain</TableCell>
          </TableRow>
        </TableBody>
      </Table>
      <Combobox multiple defaultValue={["react"]}>
        <ComboboxTrigger testID="combo" />
        <ComboboxContent accessibilityLabel="Framework">
          <ComboboxItem value="react">React</ComboboxItem>
          <ComboboxItem value="vue">Vue</ComboboxItem>
        </ComboboxContent>
      </Combobox>
    </View>
  );
}

mount(App);
