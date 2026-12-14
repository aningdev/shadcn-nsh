import { mount, View } from "nsh";

import { Pagination } from "../../../packages/ui";

function App() {
  return (
    <View style={{ padding: 20 }}>
      {/* The pager keeps its own page (`page` is left out). */}
      <Pagination
        defaultPage={2}
        totalPages={5}
        accessibilityLabel="Own pages"
        previousAccessibilityLabel="Previous"
        nextAccessibilityLabel="Next"
      />
    </View>
  );
}

mount(App);
