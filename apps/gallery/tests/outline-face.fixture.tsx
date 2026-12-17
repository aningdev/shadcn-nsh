// The outline and raised controls a theme's button face paints: a Select's outline and default
// triggers, a Button's outline, secondary and filled buttons, and a SegmentedControl.
import { selectTheme } from "@shadcn-nsh/theme";
import { mount, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import material from "../../../packages/theme/themes/material/index";
import {
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SegmentedControl,
  SegmentedControlItem,
} from "../../../packages/ui";

function App() {
  selectTheme(apple);
  return (
    <View style={{ padding: 20, gap: 16, width: 420 }}>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Button testID="theme-apple" onPress={() => selectTheme(apple)}>
          Apple
        </Button>
        <Button testID="theme-material" onPress={() => selectTheme(material)}>
          Material
        </Button>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Select value="date">
          <SelectTrigger testID="select-outline" variant="outline" style={{ width: 200 }} />
          <SelectContent listAccessibilityLabel="Sort by">
            <SelectItem value="date">Date added</SelectItem>
            <SelectItem value="name">Name</SelectItem>
          </SelectContent>
        </Select>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Select value="date">
          <SelectTrigger testID="select-default" style={{ width: 200 }} />
          <SelectContent listAccessibilityLabel="Sort by">
            <SelectItem value="date">Date added</SelectItem>
            <SelectItem value="name">Name</SelectItem>
          </SelectContent>
        </Select>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Button testID="button-outline" variant="outline">
          Open
        </Button>
        <Button testID="button-secondary" variant="secondary">
          Secondary
        </Button>
        <Button testID="button-filled">Filled</Button>
      </View>
      <SegmentedControl testID="segmented" defaultValue="a">
        <SegmentedControlItem value="a">Day</SegmentedControlItem>
        <SegmentedControlItem value="b">Week</SegmentedControlItem>
      </SegmentedControl>
    </View>
  );
}

mount(App);
