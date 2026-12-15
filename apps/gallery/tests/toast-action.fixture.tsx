import { colors, selectTheme } from "@shadcn-nsh/theme";
import { mount, signal, Text, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import { toast, Toaster } from "../../../packages/ui";

// The Apple theme's selected button ink is its primary, the same blue as the primary fill.
selectTheme(apple);

/** What the action and the dismissal did, in order. */
const events = signal<string[]>([]);
const push = (line: string) => events.set([...events(), line]);

function App() {
  return (
    <View style={{ flex: 1, gap: 8, padding: 12 }}>
      <Text style={{ color: colors.primaryForeground }}>On primary</Text>
      <Text style={{ color: colors.primaryInk }}>Primary</Text>
      <Text testID="events">{`events:${events().join(",")}`}</Text>
      <Toaster />
    </View>
  );
}

mount(App);
toast("Draft deleted", {
  duration: Infinity,
  action: { label: "Undo", onPress: () => push("undone") },
  onDismiss: (details) =>
    push(`dismissed:${details.reason}${details.actionLabel ? `:${details.actionLabel}` : ""}`),
});
