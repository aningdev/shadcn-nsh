// A calendar's keyboard highlight takes the list's own fill: a Tree's selected row is the list
// highlight in every theme, so the two must agree.
// Derived from NSH examples/nsh-gallery-ui (Apache-2.0, © Longbridge); modified. See NOTICE.
import { mount, View } from "nsh";
import type { TreeItem } from "nsh/base";

import { Calendar, Tree } from "../../../packages/ui";

const files: TreeItem[] = [
  { id: "src", label: "src" },
  { id: "notes", label: "notes.txt" },
];

function App() {
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <Calendar defaultValue="2026-03-10" />
      <Tree
        testID="tree"
        accessibilityLabel="Files"
        items={files}
        defaultSelected="src"
        style={{ width: 240, height: 120 }}
      />
    </View>
  );
}

mount(App);
