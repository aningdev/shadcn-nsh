import { Ellipsis } from "lucide";
import { mount, signal, Text, token, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import {
  Menu,
  MenuButton,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
  Separator,
} from "../../../packages/ui";

function App() {
  const changes = signal(0);
  const selected = signal(0);
  const off = signal(false);
  const square = signal(false);
  const loud = signal(false);
  const withIcon = signal(false);
  const picked = signal("none");
  const sidebar = signal(true);
  const sort = signal("Name");
  const why = signal("");
  return (
    <View>
      <Text>{`why=${why()}`}</Text>
      <Text>picked {() => picked()}</Text>
      {/* The line the theme draws elsewhere, to compare a group divider with. */}
      <Separator testID="line-probe" />
      <Text>sidebar {() => (sidebar() ? "on" : "off")}</Text>
      <Text>after</Text>
      <Text>sort {() => sort()}</Text>
      {/* The danger tone itself, to compare a destructive row's ink with. */}
      <Text style={{ color: token("destructive") }}>danger tone</Text>
      <Menu>
        <MenuTrigger>Open K</MenuTrigger>
        <MenuContent>
          <MenuGroup>
            <MenuItem onSelect={() => picked.set("A")}>
              <Text>Key A</Text>
            </MenuItem>
            <MenuItem disabled onSelect={() => picked.set("B")}>
              <Text>Key B</Text>
            </MenuItem>
            <MenuItem onSelect={() => picked.set("C")}>
              <Text>Key C</Text>
            </MenuItem>
          </MenuGroup>
          <MenuSeparator testID="group-rule" />
          <MenuCheckboxItem
            checked={sidebar()}
            onCheckedChange={(next, details) => {
              sidebar.set(next);
              why.set(`${details.reason} ${details.source ?? "none"}`);
            }}
          >
            <Text>Sidebar</Text>
          </MenuCheckboxItem>
          <MenuRadioGroup
            testID="sort-group"
            style={{ width: 240 }}
            value={sort()}
            onValueChange={(next, details) => {
              sort.set(next);
              why.set(`${details.reason} ${details.source ?? "none"}`);
            }}
          >
            <MenuRadioItem value="Name">
              <Text>By name</Text>
            </MenuRadioItem>
            <MenuRadioItem value="Date">
              <Text>By date</Text>
            </MenuRadioItem>
          </MenuRadioGroup>
        </MenuContent>
      </Menu>
      <Text>changes {() => changes()}</Text>
      <Text>selected {() => selected()}</Text>
      <BaseButton onPress={() => off.set(true)}>
        <Text>Flip</Text>
      </BaseButton>
      <Menu onOpenChange={() => changes.set(changes() + 1)}>
        <MenuTrigger>Open M</MenuTrigger>
        <MenuContent>
          <MenuItem onSelect={() => selected.set(selected() + 1)}>
            <Text>Item A</Text>
          </MenuItem>
          <MenuItem disabled={off()}>
            <Text>Item B</Text>
          </MenuItem>
          <MenuItem destructive onSelect={() => selected.set(selected() + 1)}>
            Erase
          </MenuItem>
          <MenuCheckboxItem checked>
            <Text>Checked</Text>
          </MenuCheckboxItem>
          <MenuSub>
            <MenuSubTrigger>More</MenuSubTrigger>
            <MenuSubContent>
              <MenuItem>
                <Text>Sub item</Text>
              </MenuItem>
            </MenuSubContent>
          </MenuSub>
          <MenuSub>
            <MenuSubTrigger leading={<Text>★</Text>}>Picked</MenuSubTrigger>
            <MenuSubContent>
              <MenuItem>
                <Text>Picked item</Text>
              </MenuItem>
            </MenuSubContent>
          </MenuSub>
          <MenuSub>
            <MenuSubTrigger style={{ display: "none" }}>Gone</MenuSubTrigger>
            <MenuSubContent>
              <MenuItem>
                <Text>Gone item</Text>
              </MenuItem>
            </MenuSubContent>
          </MenuSub>
        </MenuContent>
      </Menu>
      <Menu>
        <MenuTrigger>
          <View
            role="button"
            accessibilityLabel="Open N"
            expandedStyle={{ backgroundColor: token("accent") }}
          >
            <Text>Open N</Text>
          </View>
        </MenuTrigger>
        <MenuContent>
          <MenuItem>
            <Text>Item N</Text>
          </MenuItem>
        </MenuContent>
      </Menu>
      <Menu>
        <MenuTrigger
          variant="ghost"
          icon={Ellipsis}
          accessibilityLabel="More"
          testID="more-trigger"
        />
        <MenuContent>
          <MenuItem>
            <Text>More item</Text>
          </MenuItem>
        </MenuContent>
      </Menu>
      <MenuButton
        items={[
          { id: "name", label: "By name", checked: sort() === "Name" },
          { id: "date", label: "By date", checked: sort() === "Date" },
          { id: "share", label: "Share", items: [{ id: "mail", label: "Mail" }] },
          { id: "none", label: "None", disabled: true },
        ]}
        onSelect={(id) => sort.set(id === "date" ? "Date" : id === "name" ? "Name" : id)}
        title="Arrange"
      >
        Arrange
      </MenuButton>
      <BaseButton onPress={() => square.set(!square())}>
        <Text>Resize</Text>
      </BaseButton>
      <BaseButton onPress={() => loud.set(!loud())}>
        <Text>Retone</Text>
      </BaseButton>
      <BaseButton onPress={() => withIcon.set(!withIcon())}>
        <Text>Icon</Text>
      </BaseButton>
      {/* The trigger draws whichever host its props ask for, so a `size` or a `variant` that
          changes later draws the other one. */}
      <Menu>
        <MenuTrigger
          size={square() ? undefined : "lg"}
          icon={square() ? Ellipsis : undefined}
          variant={loud() ? "default" : "secondary"}
          accessibilityLabel={square() ? "Shapes" : undefined}
          testID="shape-trigger"
        >
          {square() ? undefined : "Shapes"}
        </MenuTrigger>
        <MenuContent>
          <MenuItem>
            <Text>Shape item</Text>
          </MenuItem>
        </MenuContent>
      </Menu>
      {/* No child: an `icon` makes the trigger a button where it was the empty element itself. */}
      <Menu>
        <MenuTrigger
          icon={withIcon() ? Ellipsis : undefined}
          accessibilityLabel="Bare"
          testID="bare-trigger"
        />
        <MenuContent>
          <MenuItem>
            <Text>Bare item</Text>
          </MenuItem>
        </MenuContent>
      </Menu>
      <Menu>
        <MenuTrigger disabled={off()}>Open O</MenuTrigger>
        <MenuContent>
          <MenuItem>
            <Text>Item O</Text>
          </MenuItem>
        </MenuContent>
      </Menu>
      <Menu>
        <MenuTrigger>Open W</MenuTrigger>
        <MenuContent minWidth={260} accessibilityLabel="Wide menu">
          <MenuItem>
            <Text>Wide item</Text>
          </MenuItem>
        </MenuContent>
      </Menu>
    </View>
  );
}

mount(App);
