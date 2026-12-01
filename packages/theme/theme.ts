/**
 * Theme v5 runtime entry: the public reader for colors, shape, metrics, surfaces, feedback, motion
 * and control recipes (`docs/theme.md`). The sections live in `runtime/`.
 *
 * Derived from NSH examples/nsh-gallery-ui (Apache-2.0, © Longbridge); modified. See NOTICE.
 */
import type { ResolvedSurfaceEffect } from "./effects";

export type { ResolvedSurfaceEffect };

export type {
  AnyColorKey,
  AppTheme,
  ColorExpr,
  CoreColorKey,
  EdgeSpec,
  ElevationScale,
  FaceExpr,
  MaterialSpec,
  Mode,
  ModeOrFlat,
  MotionSpringSpec,
  SpringRole,
  SlotCorner,
  SlotSize,
  SurfaceEffectKind,
  SurfaceEffectSpec,
  SurfaceMaterial,
  SurfaceRole,
  SurfaceSample,
  SurfaceSpec,
  ThemeSpec,
  ThemeSwitchKind,
  Tiered,
  TimingSpec,
  ToneColorKey,
  TypeRole,
} from "./schema";

export {
  SURFACE_SHADERS,
  TRANSITION_SHADERS,
  resolveSurfaceEffect,
  resolveTransitionShader,
} from "./effects";
export { resolveMaterial } from "./materials";

/** L1 axes. `defineTheme` expands them and does not store them on `ThemeSpec`. */
export type {
  ParadigmDensity,
  ParadigmDepth,
  ParadigmFeedback,
  ParadigmMotion,
  ParadigmPatch,
  ParadigmShape,
  ParadigmStroke,
  ThemeParadigm,
} from "./paradigm";
export { expandParadigm } from "./paradigm";

export {
  activeSpec,
  activeTheme,
  CAPSULE_RADIUS,
  currentTheme,
  isDark,
  selectTheme,
  terminal,
  TERMINAL_COLUMN,
  TERMINAL_GAP,
  TERMINAL_ROW,
  tier,
} from "./runtime/state";

export {
  alpha,
  chart,
  colors,
  type Palette,
  resolveColor,
  tints,
  type Tone,
  toneColor,
  toneTint,
} from "./runtime/colors";

export {
  buttonCorner,
  controlHeight,
  cornerCurve,
  font,
  header,
  hitTarget,
  iconSize,
  metrics,
  rounded,
  shape,
  stroke,
  systemControls,
} from "./runtime/metrics";

export {
  EDGE_WIDTH,
  elevation,
  type ElevationLevel,
  elevationScale,
  faceColor,
  fillStyle,
  insetEdge,
  outerEdge,
  type PlatformMaterialProps,
  type ResolvedFace,
  type ResolvedSurface,
  surface,
  surfaceBorderWidth,
  surfaceHasEdgeLine,
  surfaceShadow,
} from "./runtime/surfaces";

export {
  animate,
  type EnterSide,
  follow,
  motion,
  type MotionPresetName,
  type Timing,
} from "./runtime/motion";

export {
  dimmed,
  feedback,
  focusRing,
  HALO_ALPHA,
  hovered,
  press,
  RING_SEPARATOR,
} from "./runtime/feedback";

export {
  control,
  type ResolvedChoiceEdge,
  type ResolvedControlMap,
  type ResolvedEdge,
  type ResolvedSwitchEdge,
} from "./runtime/controls";
