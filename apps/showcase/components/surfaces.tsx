// What the Styling group's surface scenes share (Materials, Theme Specimen): the picture a material
// shows through, and the words for what a surface draws on this platform.

import { Text, View } from "nsh";

import { colors, type ResolvedSurface, shape } from "@/lib/ui/theme";

/** What a surface draws, as two lines: its material, and what this run draws. */
export function materialLines(resolved: ResolvedSurface): readonly [string, string] {
  const material = resolved.material;
  if (material === null) return ["material: none", "draws: opaque fill"];
  const drawn = {
    window: "system window material",
    glass: `system glass ${material.glass ?? ""}`.trim(),
    native: nativeLabel(resolved, material.name),
    css: resolved.materialStyle.backdropFilter
      ? `CSS backdropFilter blur(${material.blur}px)${resolved.materialStyle.backdropFilter.includes("saturate") ? ` saturate(${material.saturate})` : ""}`
      : "CSS material fill, no blur",
    opaque: "Solid fill",
  }[resolved.materialMode];
  return [`material: ${material.name}`, `draws: ${drawn}`];
}

/** The system material a native surface asks this platform for. */
function nativeLabel(resolved: ResolvedSurface, material: string): string {
  const mac = resolved.platformProps.macos?.backdrop;
  if (mac !== undefined) {
    return `macOS ${mac.material ?? material}${mac.blending === "behindWindow" ? ", behind window" : ""}`;
  }
  if (resolved.platformProps.windows !== undefined) return "Windows blur";
  return `system ${material}`;
}

/** High-contrast geometric backdrop so refraction, blur and opacity differences read at a glance.
 * `caption` sets a line of large text across its middle, for a scene that leaves the middle clear. */
export function PatternBackdrop(props: { caption?: string }) {
  return (
    <View
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        padding: 12,
        justifyContent: "space-between",
        backgroundImage: `linear-gradient(125deg, ${colors.info} 0%, ${colors.success} 35%, ${colors.warning} 68%, ${colors.destructive} 100%)`,
        pointerEvents: "none",
      }}
    >
      <View style={{ flexDirection: "row", gap: 8, height: 26 }}>
        <View
          style={{ flex: 1, borderRadius: shape.control, backgroundColor: colors.destructive }}
        />
        <View style={{ flex: 1, borderRadius: shape.control, backgroundColor: colors.warning }} />
        <View style={{ flex: 1, borderRadius: shape.control, backgroundColor: colors.primary }} />
        <View style={{ flex: 1, borderRadius: shape.control, backgroundColor: colors.info }} />
      </View>
      <If when={props.caption != null}>
        <View style={{ flexDirection: "row", gap: 14, alignItems: "center" }}>
          <View
            style={{
              width: 52,
              height: 52,
              borderRadius: 26,
              backgroundColor: colors.primary,
            }}
          />
          <Text
            style={{
              flex: 1,
              fontSize: 20,
              fontWeight: "700",
              color: colors.primaryForeground,
            }}
          >
            {props.caption ?? ""}
          </Text>
        </View>
      </If>
      <View style={{ flexDirection: "row", gap: 8, height: 22 }}>
        <View style={{ flex: 2, borderRadius: shape.control, backgroundColor: colors.info }} />
        <View
          style={{ flex: 1, borderRadius: shape.control, backgroundColor: colors.destructive }}
        />
        <View style={{ flex: 2, borderRadius: shape.control, backgroundColor: colors.success }} />
      </View>
    </View>
  );
}
