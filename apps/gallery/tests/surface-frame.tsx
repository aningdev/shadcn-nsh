// Test helper: the surface a fixture paints when it exercises `SurfaceFrame`'s own behavior
// (nesting and a stable outer node). Apps draw with `resolveSurface` on a `View`.

import {
  control,
  type MaterialHost,
  type MaterialName,
  resolveSurface,
  rounded,
  shape,
  surfaceBorderWidth,
  type SurfaceLayerName,
  type ViewSurfaceRole,
} from "@shadcn-nsh/theme";
import { platform, type ViewStyle } from "nsh";

import { cardSurface, SurfaceFrame } from "../../../packages/ui/lib/surface-look";

type FrameOptions = {
  readonly role?: ViewSurfaceRole;
  readonly layer?: SurfaceLayerName;
  readonly material?: MaterialName | null;
  readonly popup?: boolean;
  readonly interactive?: boolean;
  readonly elevation?: boolean;
  readonly host?: MaterialHost;
};

export function surfaceFrameProps(options: FrameOptions): {
  look: ReturnType<typeof resolveSurface>;
  skin: ViewStyle;
} {
  const look =
    options.layer === undefined
      ? resolveSurface({ role: options.role ?? "card", elevation: options.elevation })
      : resolveSurface({
          layer: options.layer,
          elevation: options.elevation,
          interactive: options.interactive,
          material: options.material,
          host: options.host ?? (options.popup && platform.desktop ? "popup" : "view"),
        });
  const skin =
    options.layer === undefined && (options.role ?? "card") === "card"
      ? cardSurface({ elevation: options.elevation })
      : {
          ...frameOf(look, options.layer),
          ...look.materialStyle,
        };
  return { look, skin };
}

function frameOf(
  look: ReturnType<typeof resolveSurface>,
  layer: SurfaceLayerName | undefined,
): ViewStyle {
  if (layer === "chrome") return {};
  return {
    ...rounded(cornerOf(layer)),
    borderWidth: surfaceBorderWidth(look.materialStyle.borderColor as string | undefined),
  };
}

function cornerOf(layer: Exclude<SurfaceLayerName, "chrome"> | undefined): number {
  switch (layer) {
    case "modal":
      return shape.modal;
    case "popover":
    case "toast":
      return control("popup").corner;
    case "dock":
      return shape.container;
    case "tooltip":
    case undefined:
      return shape.control;
  }
}

export { SurfaceFrame };
