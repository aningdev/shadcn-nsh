import { colors, selectTheme } from "@shadcn-nsh/theme";
import { mount, View } from "nsh";

import winui from "../../../packages/theme/themes/winui/index";
import { Button, Select, SelectContent, SelectItem, SelectTrigger } from "../../../packages/ui";

selectTheme(winui);

function App() {
  return (
    <View style={{ gap: 8, padding: 12, width: 360 }}>
      <Select defaultValue="email">
        <SelectTrigger testID="select" accessibilityLabel="Email" style={{ width: 220 }} />
        <SelectContent>
          <SelectItem value="email">Email</SelectItem>
          <SelectItem value="phone">Phone</SelectItem>
        </SelectContent>
      </Select>
      <Select defaultValue="email">
        <SelectTrigger
          testID="select-outline"
          variant="outline"
          accessibilityLabel="Email outline"
          style={{ width: 220 }}
        />
        <SelectContent>
          <SelectItem value="email">Email</SelectItem>
        </SelectContent>
      </Select>
      <Button variant="outline" testID="button-outline" onPress={() => {}}>
        Outline
      </Button>
      <Select defaultValue="email" disabled>
        <SelectTrigger
          testID="select-disabled"
          accessibilityLabel="Email disabled"
          style={{ width: 220 }}
        />
        <SelectContent>
          <SelectItem value="email">Email</SelectItem>
        </SelectContent>
      </Select>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <View
          testID="chevron-ink-probe"
          style={{ width: 12, height: 12, backgroundColor: colors.mutedForeground }}
        />
        <View
          testID="pill-ink-probe"
          style={{ width: 12, height: 12, backgroundColor: colors.primary }}
        />
      </View>
      <Select defaultValue="email" defaultOpen>
        <SelectTrigger
          testID="select-open"
          accessibilityLabel="Email open"
          style={{ width: 220 }}
        />
        <SelectContent>
          <SelectItem value="email">Email</SelectItem>
          <SelectItem value="phone">Phone</SelectItem>
        </SelectContent>
      </Select>
    </View>
  );
}

mount(App);
