/**
 * The corner a frame draws, as the surface shader that paints it reads it.
 *
 * A style states a radius in points. `CAPSULE_RADIUS` is the library's capsule marker (`"full"` in
 * a control slot); the shader cannot know the frame's size when the style is resolved, so a capsule
 * crosses as `CAPSULE_CORNER` and the shader takes half the frame's shorter side at draw time.
 */
import type { StyleProp, ViewStyle } from "nsh";

/** A radius this large draws a full capsule (`"full"` in a control slot). */
export const CAPSULE_RADIUS = 999;

/** `uniforms.corner` for a capsule corner: the shader uses half the frame's shorter side. */
export const CAPSULE_CORNER = -1;

/** Top-left, top-right, bottom-right, bottom-left radii in points (a WGSL `vec4f`'s components). */
export type FrameCorners = readonly [number, number, number, number];

/** The corner fields a frame's style may state. */
type CornerStyle = Pick<
  ViewStyle,
  | "borderRadius"
  | "borderTopLeftRadius"
  | "borderTopRightRadius"
  | "borderBottomRightRadius"
  | "borderBottomLeftRadius"
>;

const CORNER_KEYS = [
  "borderRadius",
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius",
] as const satisfies readonly (keyof CornerStyle)[];

/**
 * Read the corner radii a frame's style draws: nested styles are read in order (a later one wins),
 * a per-corner value beats the flat `borderRadius`, and an absent one is square. Capsule radii
 * become `CAPSULE_CORNER`.
 */
export function resolveFrameCorners(style: StyleProp<ViewStyle> | undefined): FrameCorners {
  const stated: CornerStyle = {};
  const read = (part: StyleProp<ViewStyle>) => {
    if (part == null || part === false) return;
    if (Array.isArray(part)) {
      for (const item of part) read(item);
      return;
    }
    const fields = part as ViewStyle;
    for (const key of CORNER_KEYS) {
      const value = fields[key];
      if (value !== undefined) stated[key] = value;
    }
  };
  read(style);
  const corner = (own: number | undefined) => {
    const radius = own ?? stated.borderRadius ?? 0;
    return radius >= CAPSULE_RADIUS ? CAPSULE_CORNER : Math.max(radius, 0);
  };
  return [
    corner(stated.borderTopLeftRadius),
    corner(stated.borderTopRightRadius),
    corner(stated.borderBottomRightRadius),
    corner(stated.borderBottomLeftRadius),
  ];
}
