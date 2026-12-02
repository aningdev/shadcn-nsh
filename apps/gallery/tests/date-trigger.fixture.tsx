import { mount, signal, Text, View } from "nsh";

import { Button, DatePicker, DatePickerContent, DatePickerTrigger } from "../../../packages/ui";

function App() {
  const due = signal("2031-06-10");
  const open = signal(false);
  const picked = signal<string | null>(null);
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <DatePicker value={due()} open={open()} onOpenChange={({ open: next }) => open.set(next)}>
        <DatePickerTrigger testID="due-date" accessibilityLabel="Due date" />
        <DatePickerContent />
      </DatePicker>
      <Text>due={due()}</Text>
      {/* A title of the app's own that follows the value. */}
      <DatePicker
        value={picked()}
        onChange={({ value }) => picked.set(typeof value === "string" ? value : null)}
      >
        <DatePickerTrigger testID="picked">
          {picked() ? `On ${picked()}` : "No date"}
        </DatePickerTrigger>
        <DatePickerContent />
      </DatePicker>
      <Button onPress={() => picked.set("2031-06-12")}>Pick</Button>
    </View>
  );
}

mount(App);
