// Surface: the two surfaces in the page, the layers over it on a picture, and a layer's material
// chosen by name.
import {
  chart,
  materials,
  type MaterialName,
  resolveSurface,
  type SurfaceLayerName,
} from "@shadcn-nsh/theme";
import type { JSX } from "nsh";
import { signal, Text, View } from "nsh";

import { Surface } from "@/packages/ui/surface";

import { runDemo } from "./demo-entry";
import { DemoCard, DemoPage, DemoSection } from "./kit";
import { Chips, ui } from "./stage";

const LAYERS: SurfaceLayerName[] = ["dock", "popover", "toast", "modal", "tooltip"];

const NAMES = Object.keys(materials) as MaterialName[];

/** Something for a material to show through: bands of the theme's chart colors behind the content. */
function Picture(props: { children: JSX.Element }) {
  return (
    <View style={{ borderRadius: 12, overflow: "hidden", padding: 16 }}>
      <View
        style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0, flexDirection: "row" }}
      >
        <Each of={[chart.chart1, chart.chart2, chart.chart3, chart.chart4, chart.chart5]}>
          {(color) => <View style={{ flex: 1, backgroundColor: color() }} />}
        </Each>
      </View>
      {props.children}
    </View>
  );
}

function Name(props: { children: string }) {
  return <Text style={{ fontWeight: "600", color: ui().text }}>{props.children}</Text>;
}

function App() {
  const material = signal<MaterialName>("glass");
  return (
    <DemoPage title="Surface">
      <DemoCard>
        <DemoSection title="In the page" axis="block">
          <View style={{ gap: 12 }}>
            <Surface style={{ padding: 16, gap: 12 }}>
              <Name>card</Name>
              <Surface role="inset" style={{ padding: 12 }}>
                <Name>inset</Name>
              </Surface>
            </Surface>
          </View>
        </DemoSection>
        <DemoSection title="Over the page" axis="block">
          <Picture>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
              <Each of={LAYERS}>
                {(layer) => (
                  <Surface layer={layer()} style={{ padding: 16, flexGrow: 1 }}>
                    <Text
                      style={{ fontWeight: "600", color: resolveSurface({ layer: layer() }).ink }}
                    >
                      {layer()}
                    </Text>
                  </Surface>
                )}
              </Each>
            </View>
          </Picture>
        </DemoSection>
        <DemoSection title="By name" axis="block">
          <View style={{ gap: 12 }}>
            <Chips
              label="material"
              options={NAMES}
              value={material()}
              onChange={(name) => material.set(name)}
            />
            <Picture>
              <Surface
                layer="dock"
                material={material()}
                style={{ padding: 24, alignItems: "center" }}
              >
                <Text
                  style={{
                    fontWeight: "600",
                    color: resolveSurface({ layer: "dock", material: material() }).ink,
                  }}
                >
                  {material()}
                </Text>
              </Surface>
            </Picture>
          </View>
        </DemoSection>
      </DemoCard>
    </DemoPage>
  );
}

runDemo(App);
