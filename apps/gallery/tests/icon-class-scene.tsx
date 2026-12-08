// The icons an app's `tint-*` class reaches: one in a button, an icon button, a menu row and a tab's
// title. The icon is an image (an icon set's SVG), the form a class can recolour.
import { X } from "lucide";
import { View } from "nsh";

import {
  Button,
  IconButton,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  TabTitle,
  iconImage,
} from "../../../packages/ui";

// `#000` is the template ink an image is recoloured from, never painted.
const image = iconImage(X, { ink: "#000" });

export function IconScene(props: { tint?: string }) {
  return (
    <View style={{ gap: 12, padding: 12, alignItems: "flex-start" }}>
      <Button icon={image} class={props.tint}>
        Button
      </Button>
      <IconButton icon={image} accessibilityLabel="Close" class={props.tint} />
      <TabTitle name="Tab" icon={image} selected class={props.tint} />
      <Menu>
        <MenuTrigger>Open menu</MenuTrigger>
        <MenuContent>
          <MenuItem icon={image} class={props.tint}>
            Menu row
          </MenuItem>
        </MenuContent>
      </Menu>
    </View>
  );
}
