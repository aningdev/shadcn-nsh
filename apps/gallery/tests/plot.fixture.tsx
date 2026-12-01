// A plot wears the library's cross line and hover dot: one with the default line, one with
// `crossLine="band"` over bars, and one with none. Each reports the row under the pointer, so a
// test holds the shell's hover wiring.
import { mount, signal, Text, View } from "nsh";

import { colors } from "../../../packages/theme";
import { Bar, Grid, Line, Plot, plotGrid, seriesColor } from "../../../packages/ui";

const SALES = [
  { month: "Jan", online: 40, store: 22 },
  { month: "Feb", online: 62, store: 31 },
  { month: "Mar", online: 78, store: 44 },
];

const read = (index: number | null) => (index == null ? "null" : String(index));

const line = signal<number | null>(null);
const band = signal<number | null>(null);
const none = signal<number | null>(null);

function App() {
  return (
    <View style={{ padding: 12, gap: 10, backgroundColor: colors.background }}>
      <Text testID="line-read">{`line=${read(line())}`}</Text>
      <Text testID="band-read">{`band=${read(band())}`}</Text>
      <Text testID="none-read">{`none=${read(none())}`}</Text>
      <Plot
        testID="line"
        data={SALES}
        y="online"
        onHoverChange={({ index }) => line.set(index)}
        style={{ width: 240, height: 80 }}
      >
        <Grid y={[40, 60, 80]} style={plotGrid()} />
        <Line style={{ stroke: seriesColor(0), strokeWidth: 2 }} />
      </Plot>
      <Plot
        testID="band"
        data={SALES}
        xScale={{ type: "band" }}
        crossLine="band"
        onHoverChange={({ index }) => band.set(index)}
        style={{ width: 240, height: 80 }}
      >
        <Grid y={[40, 60, 80]} style={plotGrid()} />
        <Bar value="online" style={{ fill: seriesColor(0) }} />
      </Plot>
      <Plot
        testID="none"
        data={SALES}
        y="online"
        crossLine={false}
        onHoverChange={({ index }) => none.set(index)}
        style={{ width: 240, height: 80 }}
      >
        <Grid y={[40, 60, 80]} style={plotGrid()} />
        <Line style={{ stroke: seriesColor(0), strokeWidth: 2 }} />
      </Plot>
    </View>
  );
}

mount(App);
