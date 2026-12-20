// Rows in a RowGroup abut whatever gap their parent lays out.
import { mount, Text, View } from "nsh";

import { RowGroup } from "../../../packages/ui/lib/rows";

function App() {
  return (
    <View style={{ gap: 16, padding: 12 }}>
      <Text>Rows</Text>
      <RowGroup>
        <View testID="row-a" style={{ height: 40 }} />
        <View testID="row-b" style={{ height: 40 }} />
      </RowGroup>
    </View>
  );
}

mount(() => <App />);
