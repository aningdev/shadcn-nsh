import { mount, signal, Text, View } from "nsh";

import { Marker, MarkerContent, MarkerIcon } from "../../../packages/ui";

function App() {
  const pressed = signal(0);
  const status = signal("Thinking…");
  return (
    <View style={{ padding: 12, gap: 8, width: 320 }}>
      <Marker testID="status" accessible accessibilityLabel="Compacted">
        <MarkerContent>Compacted earlier</MarkerContent>
      </Marker>
      <Marker testID="border" variant="border">
        <MarkerIcon>
          <Text>•</Text>
        </MarkerIcon>
        <MarkerContent>Searching</MarkerContent>
      </Marker>
      <Marker testID="override" variant="border" class="border-b-[4px]">
        <MarkerContent>Wide border</MarkerContent>
      </Marker>
      <Marker testID="separator" variant="separator">
        <MarkerContent>Today</MarkerContent>
      </Marker>
      <Marker
        testID="announced"
        accessible
        role="button"
        accessibilityLabel="Streaming status"
        onPress={() => status.set("Done")}
      >
        <MarkerContent announce={status()} />
      </Marker>
      <Marker
        testID="action"
        accessible
        role="button"
        accessibilityLabel="Retry"
        onPress={() => pressed.update((count) => count + 1)}
      >
        <MarkerContent>Retry</MarkerContent>
      </Marker>
      <Text>{`pressed=${pressed()}`}</Text>
    </View>
  );
}

mount(App);
