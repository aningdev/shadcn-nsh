// The surfaces preview: the two in-page roles, the six layers over a picture of the chart
// colours, and how this platform draws each one with the theme's current materials.
import {
  chart,
  colors,
  type MaterialMode,
  resolveSurface,
  type SurfaceLayerName,
  type ViewSurfaceRole,
} from "@shadcn-nsh/theme";
import { type JSX, Text, View } from "nsh";

import { effectiveMaterialOf, type GlassRole } from "../../lib/config";
import { config } from "../../lib/state";

const ROLES: { name: ViewSurfaceRole; use: string }[] = [
  { name: "card", use: "Holds content" },
  { name: "inset", use: "A well sunk into a card" },
];

const LAYERS: { name: SurfaceLayerName; role: GlassRole; use: string }[] = [
  { name: "chrome", role: "chrome", use: "The window's frame" },
  { name: "dock", role: "glass", use: "Controls over a picture" },
  { name: "modal", role: "modal", use: "Dialogs and sheets" },
  { name: "popover", role: "overlay", use: "Menus and popovers" },
  { name: "toast", role: "overlay", use: "Notices" },
  { name: "tooltip", role: "hint", use: "Hints" },
];

const DRAWN: Record<Exclude<MaterialMode, "css">, string> = {
  window: "Window material",
  glass: "System glass",
  native: "System material",
  opaque: "Solid fill",
};

function drawn(look: ReturnType<typeof resolveSurface>): string {
  if (look.materialMode !== "css") return DRAWN[look.materialMode];
  return look.materialStyle.backdropFilter === undefined ? "CSS fill, no blur" : "CSS blur + tint";
}

const TILE = { padding: 14, gap: 3, flexGrow: 1, flexBasis: 170, minWidth: 0 } as const;

function Picture(props: { children: JSX.Element }) {
  return (
    <View style={{ borderRadius: 12, overflow: "hidden", padding: 14 }}>
      <View
        style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0, flexDirection: "row" }}
      >
        <Each of={[chart.chart1, chart.chart2, chart.chart3, chart.chart4, chart.chart5]}>
          {(color) => <View style={{ flex: 1, backgroundColor: color() }} />}
        </Each>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>{props.children}</View>
    </View>
  );
}

function TileLabel(props: { name: string; note: string; ink?: string }) {
  return (
    <>
      <Text style={{ fontSize: 13, fontWeight: "600", color: props.ink ?? colors.foreground }}>
        {props.name}
      </Text>
      <Text style={{ fontSize: 11, lineHeight: 15, color: props.ink ?? colors.mutedForeground }}>
        {props.note}
      </Text>
    </>
  );
}

export function SurfacesPreview() {
  const layerLook = (layer: (typeof LAYERS)[number]) => {
    const material = effectiveMaterialOf(config(), layer.role);
    const look = resolveSurface({
      layer: layer.name,
      material: material ?? undefined,
      host: "view",
    });
    return { material, look };
  };
  // Why every layer is an opaque fill, when it is: the theme asks for no material, or it does and
  // this platform draws none.
  const opaqueNote = (): string | null => {
    const layers = LAYERS.map(layerLook);
    if (layers.some(({ look }) => look.materialMode !== "opaque")) return null;
    return layers.every(({ material }) => material === null)
      ? "This theme uses no material, so every surface is Solid. Choose one under Surfaces."
      : "This platform draws no material, so every surface is Solid.";
  };

  return (
    <View style={{ width: "100%", maxWidth: 900, alignSelf: "center", gap: 14 }}>
      <View style={{ gap: 8 }}>
        <Text style={{ fontSize: 12, fontWeight: "600", color: colors.mutedForeground }}>
          In the page: role
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
          <Each of={ROLES}>
            {(role) => {
              const look = () => resolveSurface({ role: role().name });
              return (
                <View {...look().platformProps} style={[look().materialStyle, TILE]}>
                  <TileLabel name={role().name} note={role().use} ink={look().ink} />
                </View>
              );
            }}
          </Each>
        </View>
      </View>

      <View style={{ gap: 8 }}>
        <Text style={{ fontSize: 12, fontWeight: "600", color: colors.mutedForeground }}>
          Over the page: layer and material
        </Text>
        <Picture>
          <Each of={LAYERS}>
            {(layer) => {
              const info = () => layerLook(layer());
              return (
                <View {...info().look.platformProps} style={[info().look.materialStyle, TILE]}>
                  <TileLabel
                    name={layer().name}
                    note={`${layer().use} · ${drawn(info().look)}`}
                    ink={info().look.ink}
                  />
                </View>
              );
            }}
          </Each>
        </Picture>
      </View>

      {opaqueNote() === null ? null : (
        <Text style={{ fontSize: 12, color: colors.mutedForeground }}>{opaqueNote()}</Text>
      )}
    </View>
  );
}
