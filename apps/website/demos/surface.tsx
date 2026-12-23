// Surface: every surface the library has, side by side — the two in the page, the six layers over
// it, and the seven materials a layer can name. Each says how this platform draws it.
import {
  activeTheme,
  chart,
  type MaterialMode,
  materials,
  type MaterialName,
  resolveSurface,
  type SurfaceLayerName,
  type ViewSurfaceRole,
} from "@shadcn-nsh/theme";
import type { JSX } from "nsh";
import { Text, View } from "nsh";

import { Surface } from "@/packages/ui/surface";

import { runDemo } from "./demo-entry";
import { DemoCard, DemoPage, DemoSection } from "./kit";
import { ui } from "./stage";

const ROLES: { name: ViewSurfaceRole; use: string }[] = [
  { name: "card", use: "Holds content" },
  { name: "inset", use: "A well sunk into a card" },
];

const LAYERS: { name: SurfaceLayerName; use: string }[] = [
  { name: "chrome", use: "The window's frame" },
  { name: "dock", use: "Controls over a picture" },
  { name: "modal", use: "Dialogs and sheets" },
  { name: "popover", use: "Menus and popovers" },
  { name: "toast", use: "Notices" },
  { name: "tooltip", use: "Hints" },
];

/** The themes whose tooltip takes the page's opposite: light in the dark, dark in the light. */
const INVERTED_TOOLTIP = ["shadcn", "material"];

const layerNote = (layer: (typeof LAYERS)[number]) =>
  layer.name === "tooltip" && INVERTED_TOOLTIP.includes(activeTheme().id)
    ? `${layer.use}, inverted to stand out`
    : layer.use;

const MATERIALS = Object.keys(materials) as MaterialName[];

/** What a surface's material comes to here. */
function drawn(look: ReturnType<typeof resolveSurface>): string {
  const DRAWN: Record<MaterialMode, string> = {
    window: "Window material",
    glass: "System glass",
    native: "System material",
    css: look.materialStyle.backdropFilter === undefined ? "CSS fill, no blur" : "CSS blur + tint",
    opaque: "Solid fill",
  };
  return DRAWN[look.materialMode];
}

/** Something for a material to show through: bands of the theme's chart colors behind the tiles. */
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
      <Tiles>{props.children}</Tiles>
    </View>
  );
}

function Tiles(props: { children: JSX.Element }) {
  return <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>{props.children}</View>;
}

const TILE = { padding: 16, gap: 4, flexGrow: 1, flexBasis: 150 } as const;

function Label(props: { name: string; note: string; ink?: string }) {
  return (
    <>
      <Text style={{ fontWeight: "600", color: props.ink ?? ui().text }}>{props.name}</Text>
      <Text style={{ fontSize: 12, color: props.ink ?? ui().text }}>{props.note}</Text>
    </>
  );
}

function App() {
  return (
    <DemoPage title="Surface">
      <DemoCard>
        <DemoSection title="In the page: role" axis="block">
          <Tiles>
            <Each of={ROLES}>
              {(role) => (
                <Surface role={role().name} style={TILE}>
                  <Label name={role().name} note={role().use} />
                </Surface>
              )}
            </Each>
          </Tiles>
        </DemoSection>
        <DemoSection title="Over the page: layer" axis="block">
          <Picture>
            <Each of={LAYERS}>
              {(layer) => (
                <Surface layer={layer().name} style={TILE}>
                  <Label
                    name={layer().name}
                    note={layerNote(layer())}
                    ink={resolveSurface({ layer: layer().name }).ink}
                  />
                </Surface>
              )}
            </Each>
          </Picture>
        </DemoSection>
        <DemoSection title="A layer's material, by name: material" axis="block">
          <Picture>
            <Each of={MATERIALS}>
              {(name) => {
                const look = () => resolveSurface({ layer: "dock", material: name() });
                return (
                  <Surface layer="dock" material={name()} style={TILE}>
                    <Label name={name()} note={drawn(look())} ink={look().ink} />
                  </Surface>
                );
              }}
            </Each>
          </Picture>
        </DemoSection>
      </DemoCard>
    </DemoPage>
  );
}

runDemo(App);
