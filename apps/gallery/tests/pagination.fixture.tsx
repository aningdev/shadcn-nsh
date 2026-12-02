import { mount, View } from "nsh";

import { Pagination } from "../../../packages/ui";

function App() {
  return (
    <View style={{ padding: 20, gap: 24 }}>
      <Pagination
        page={3}
        totalPages={5}
        accessibilityLabel="Default pages"
        previousAccessibilityLabel="Previous"
        nextAccessibilityLabel="Next"
      />
      <Pagination
        size="sm"
        page={3}
        totalPages={5}
        accessibilityLabel="Small pages"
        previousAccessibilityLabel="Previous"
        nextAccessibilityLabel="Next"
      />
      <Pagination
        page={3}
        totalPages={5}
        accessibilityLabel="Stretched pages"
        previousAccessibilityLabel="Previous"
        nextAccessibilityLabel="Next"
        itemClass="min-w-16"
      />
    </View>
  );
}

mount(App);
