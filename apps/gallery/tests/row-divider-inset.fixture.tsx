import { mount, signal, Text, View } from "nsh";

import {
  Button,
  Checkbox,
  Item,
  ItemContent,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
  Listbox,
  ListboxItem,
  ListboxItemIndicator,
  ListboxSeparator,
} from "../../../packages/ui";
import { listRow, RowDivider, RowGroup, RowLabel } from "../../../packages/ui/lib/rows";

const ROW_START = 28;
const ROW_LEADING = 44;

function DummyRow() {
  const row = listRow();
  return (
    <View {...row} testID="dummy-row">
      <RowDivider row={row} />
      <RowLabel label="Dummy" />
    </View>
  );
}

function CheckboxRow() {
  const checked = signal(true);
  const row = listRow();
  return (
    <Checkbox
      {...row}
      testID="checkbox-row"
      checked={checked()}
      onCheckedChange={(on) => checked.set(on)}
    >
      <RowDivider testID="checkbox-divider" row={row} />
      <RowLabel label="Checkbox row" />
    </Checkbox>
  );
}

function StartRow() {
  const row = listRow({ start: ROW_START });
  return (
    <View {...row} testID="start-row">
      <RowDivider testID="start-divider" row={row} />
      <RowLabel label="Start row" />
    </View>
  );
}

function LeadingBlockRow() {
  const row = listRow({ leadingWidth: ROW_LEADING });
  return (
    <View {...row} testID="leading-row">
      <RowDivider testID="leading-divider" row={row} />
      <View testID="leading-block" style={{ width: 36, height: 36 }} />
      <RowLabel label="Leading row" />
    </View>
  );
}

function App() {
  const dynamicItem = signal(false);
  const dynamicRow = signal(false);
  return (
    <View style={{ padding: 16, gap: 24, width: 420 }}>
      <RowGroup>
        <DummyRow />
        <CheckboxRow />
        <StartRow />
        <LeadingBlockRow />
      </RowGroup>

      <Listbox accessibilityLabel="Layout listbox plain">
        <ListboxItem value="plain" textValue="Listbox plain" testID="listbox-plain">
          <ItemContent>
            <ItemTitle>Listbox plain</ItemTitle>
          </ItemContent>
        </ListboxItem>
        <ListboxSeparator testID="listbox-plain-separator" />
      </Listbox>

      <Listbox accessibilityLabel="Layout listbox checked">
        <ListboxItem value="checked" textValue="Listbox checked" testID="listbox-checked">
          <ListboxItemIndicator />
          <ItemContent>
            <ItemTitle>Listbox checked</ItemTitle>
          </ItemContent>
        </ListboxItem>
        <ListboxSeparator testID="listbox-checked-separator" />
      </Listbox>

      <ItemGroup>
        <Item testID="item-plain">
          <ItemContent>
            <ItemTitle>Item plain</ItemTitle>
          </ItemContent>
        </Item>
        <ItemSeparator testID="item-plain-separator" />
      </ItemGroup>

      <ItemGroup>
        <Item testID="item-media">
          <ItemMedia variant="icon" />
          <ItemContent>
            <ItemTitle>Item media</ItemTitle>
          </ItemContent>
        </Item>
        <ItemSeparator testID="item-media-separator" />
      </ItemGroup>

      <ItemGroup>
        <If when={dynamicItem()}>
          <Item testID="dynamic-item">
            <ItemMedia variant="icon" />
            <ItemContent>
              <ItemTitle>Dynamic item</ItemTitle>
            </ItemContent>
          </Item>
        </If>
        <ItemSeparator testID="dynamic-item-separator" />
      </ItemGroup>

      <Listbox accessibilityLabel="Dynamic listbox">
        <If when={dynamicRow()}>
          <ListboxItem value="dynamic" textValue="Dynamic row">
            <ListboxItemIndicator />
            <ItemContent>
              <ItemTitle>Dynamic row</ItemTitle>
            </ItemContent>
          </ListboxItem>
        </If>
        <ListboxSeparator testID="dynamic-listbox-separator" />
      </Listbox>

      <Button testID="insert-item" onPress={() => dynamicItem.set(true)}>
        Insert item
      </Button>
      <Button testID="insert-row" onPress={() => dynamicRow.set(true)}>
        Insert row
      </Button>

      <Text>end</Text>
    </View>
  );
}

mount(App);
