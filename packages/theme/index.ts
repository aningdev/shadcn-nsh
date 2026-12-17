/**
 * Public entry of the theme package: the authoring types (`ThemeSpec` and everything it is built
 * from), the L1 paradigm axes, the L1 seeds, `defineTheme`, and the runtime reader apps and
 * components use
 * (`docs/theme.md`). Internal machinery (compilers, shader tables, invariant helpers) stays in its
 * own module and is imported from there by scripts and tests.
 *
 * Derived from NSH examples/nsh-gallery-ui (Apache-2.0, © Longbridge); modified. See NOTICE.
 */

/* Authoring types: everything a theme spec is written from (`schema.ts`). */
export type {
  AccentSource,
  AnyColorKey,
  AppTheme,
  Appearance,
  ColorExpr,
  ContrastWaiver,
  ControlsSpec,
  CoreColorKey,
  CorePalette,
  DeepPartial,
  EasingName,
  EdgeSpec,
  ElevationScale,
  FaceExpr,
  FeedbackSpec,
  FixedColorKey,
  GradientSpec,
  GradientStop,
  GlassEffectName,
  GlassRole,
  BlurMaterial,
  MaterialPreset,
  MaterialRecipe,
  MaterialSpec,
  RoleSurfaceSpec,
  MetricsSpec,
  Mode,
  ModeOrFlat,
  MotionSpec,
  MotionSpringSpec,
  MotionSpringsSpec,
  NshThemeFile,
  ShadowExpr,
  ShadowPart,
  SheenSpec,
  SlotCorner,
  SlotSize,
  SpringRole,
  Steps,
  SurfaceLayer,
  SurfaceRole,
  SurfaceSpec,
  ThemeMeta,
  ThemePatch,
  ThemeSpec,
  ThemeSwitchKind,
  Tiered,
  TieredOrFlat,
  TimingSpec,
  TokensSpec,
  ToneColorKey,
  TrackSpec,
  TypeRole,
  TypographyMetric,
  WindowBackdrop,
  WindowContentSpec,
  WindowSpec,
} from "./schema";

/* L1 paradigm axes and their patch. */
export type {
  ParadigmBorder,
  ParadigmBorderContrast,
  ParadigmBounce,
  ParadigmCorner,
  ParadigmInteraction,
  ParadigmPatch,
  ParadigmShadow,
  ParadigmSize,
  ParadigmSpeed,
  ThemeParadigm,
} from "./paradigm";

/* Continuous knobs a sparse patch turns instead of restating its L2 fields. */
export type { ThemeSeeds } from "./seeds";

/* Resolved shapes handed back by the runtime reader, and the values it exposes. */
export type {
  FocusRingValues,
  PlatformMaterialProps,
  ResolvedControlMap,
  LayerSurfaceOptions,
  ResolvedSurface,
  WindowContentSurfaceOptions,
  SurfaceOptions,
  Timing,
  Tone,
} from "./theme";

export type { Vec4 } from "./effects";

export { defineTheme } from "./schema";
export { chooseSystemAccent, withSystemAccent } from "./accent";
export { MEDIA_GROUND, MEDIA_INK } from "./media";
export { GLASS_EDGE, MATERIAL_FALLBACK, MATERIAL_PRESETS, fallbackOf } from "./materials";
export { resolveMaterialPreset, rgbCss, type ResolvedMaterialPreset } from "./material-resolve";

export {
  CAPSULE_RADIUS,
  EDGE_WIDTH,
  HALO_ALPHA,
  RING_SEPARATOR,
  TERMINAL_COLUMN,
  TERMINAL_GAP,
  TERMINAL_ROW,
  activeSpec,
  activeTheme,
  alpha,
  animate,
  buttonCorner,
  chart,
  colors,
  compileSurfaceLayer,
  control,
  controlHeight,
  cornerCurve,
  currentTheme,
  declareWindowBackdrop,
  feedback,
  fillStyle,
  follow,
  font,
  header,
  hitTarget,
  iconSize,
  identityColor,
  isDark,
  LAYERS,
  layerHost,
  layerIsTranslucent,
  layerRole,
  layerSurface,
  layerSurfaceBody,
  materialMode,
  metrics,
  motion,
  outerEdge,
  pairedInk,
  press,
  resolveColor,
  rounded,
  selectTheme,
  shape,
  stroke,
  surface,
  surfaceBody,
  surfaceBorderBottom,
  surfaceBorderWidth,
  surfaceHasEdgeLine,
  surfaceIsTranslucent,
  surfaceShadow,
  type Layer,
  type LayerSpec,
  type MaterialHost,
  type MaterialMode,
  type SurfaceLayerName,
  terminal,
  tier,
  tints,
  toneColor,
  toneTint,
  windowBackdrop,
  windowChrome,
  windowContentSurface,
} from "./theme";
