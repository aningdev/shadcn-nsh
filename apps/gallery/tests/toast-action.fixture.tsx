import { colors, selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import { toast, Toaster } from "../../../packages/ui";

// The Apple theme's selected button ink is its brand, the same blue as the primary fill.
selectTheme(apple);

function App() {
  return (
    <View style={{ flex: 1, gap: 8, padding: 12 }}>
      <Text style={{ color: colors.primaryForeground }}>On primary</Text>
      <Text style={{ color: colors.primary }}>Primary</Text>
      <Toaster />
    </View>
  );
}

mount(App);
toast("Draft deleted", { duration: Infinity, action: { label: "Undo" } });
