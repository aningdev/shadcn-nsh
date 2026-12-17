import { Loading, mount, resource, Text, View } from "nsh";

import { Skeleton } from "../../../packages/ui";

function Rows() {
  const rows = resource(async () => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return ["One", "Two"];
  });
  return (
    <View style={{ gap: 6 }}>
      <Text testID="status">{() => `loaded:${rows()?.length ?? 0}`}</Text>
      <Each of={rows() ?? []}>{(row) => <Text>{row()}</Text>}</Each>
    </View>
  );
}

function App() {
  return (
    <Loading fallback={<Skeleton testID="fallback" style={{ width: 180, height: 12 }} />}>
      <Rows />
    </Loading>
  );
}

mount(App);
