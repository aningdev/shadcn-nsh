// The bar a `Progress` fills.

import type { AnimatedValue, ViewStyle } from "nsh";

import { control, type Tone, toneColor } from "../../theme";
import { joinClass, lookClasses } from "./look";
import { motionClass } from "./motion";
import { type Live, read } from "./utils";

/** The sweep an indeterminate bar's third follows: the two values a `ProgressSweep` holds. */
interface BarSweep {
  readonly sweep: AnimatedValue;
  readonly travel: AnimatedValue;
  /** The two channels of a dual sweep (`progress.sweep: "dual"`), when a shared or own sweep has them. */
  readonly dual?: {
    readonly lead: AnimatedValue;
    readonly follow: AnimatedValue;
  };
}

/** Options of a bar's look. */
interface BarLookOptions {
  /** The track's and the fill's height, default the `track` recipe's progress height (6, 4 or 3). */
  height?: number;
  /** The fill's tone: the citrus run by default, or the app's own. */
  tone?: Live<Tone | undefined>;
  /** The bar has no value yet (pass the same to the `Progress`'s `indeterminate`). */
  indeterminate?: Live<boolean | undefined>;
  /** The sweep an indeterminate bar's third follows, read where the fill is drawn. */
  sweep?: Live<BarSweep | undefined>;
}

/** A bar's parts as the classes and styles they wear. */
interface BarLook {
  /** The track's ground, shade and corners: a class on the track, the app's `trackClass` after. */
  readonly trackClass: string;
  /** The track's style: its height and corners, over its class. */
  readonly trackStyle: ViewStyle;
  /** The fill's ground or run and its corners, and the width it glides from. */
  readonly indicatorClass: string;
  /** The fill's style: its height, corners and paint, and where it stands. */
  readonly indicatorStyle: ViewStyle;
  /** The second bar of a dual sweep (`progress.sweep: "dual"`): its clip and moving fill. */
  readonly secondary?: {
    readonly trackStyle: ViewStyle;
    readonly indicatorClass: string;
    readonly indicatorStyle: ViewStyle;
  };
}

/** The `progress` recipe's track height (points), unless a caller states one. */
export function barHeight(height?: number): number {
  return height ?? control("progress").height;
}

/** The corner of a groove `height` points tall and of its fill: `track.corner`, at most half the height. */
export const grooveRadius = (height: number): number =>
  Math.min(control("track").corner, height / 2);

/** A bar's track, `height` points tall (default the `progress` recipe's height): the groove the
 * shared `track` states — its fill, edge and shade — so one recipe settles a slider's and a bar's
 * track instead of a per-theme table. */
function barTrack(height?: number): ViewStyle {
  const h = barHeight(height);
  const r = control("track");
  return {
    height: h,
    borderRadius: grooveRadius(h),
    overflow: "hidden",
    backgroundColor: r.face,
    ...(r.shadow === undefined ? {} : { boxShadow: r.shadow }),
  };
}

/** A bar's fill, `height` points tall (default the theme's `progress.height` slot): the `fill`
 * finish's gradient (the run a slider's range draws too), or a tone's color (`up` for done,
 * `warn`, `destructive`; `accent` is the run). Neither has an edge, so a tone's bar and the run
 * read as one kind of bar. */
function barFill(height?: number, tone?: Tone): ViewStyle {
  const h = barHeight(height);
  const gradient = control("fill").gradient;
  const fill =
    tone && tone !== "primary"
      ? { backgroundColor: toneColor(tone) }
      : gradient === null
        ? {}
        : { backgroundImage: gradient };
  return { height: h, borderRadius: grooveRadius(h), ...fill };
}

/**
 * A bar's parts: the track on the shared `track` at the recipe's height, and a fill that
 * glides to each new value, or, indeterminate, a third of the track following `sweep`.
 */
export function barLook(value: Live<number>, o?: BarLookOptions): BarLook {
  const height = () => barHeight(o?.height);
  const indeterminate = () => !!read(o?.indeterminate);
  const track = () => lookClasses(barTrack(height()));
  const fill = () => lookClasses(barFill(height(), read(o?.tone)));
  const dual = () => {
    if (!indeterminate() || control("progress").sweep !== "dual") return undefined;
    const sweep = read(o?.sweep);
    return sweep?.dual ? { sweep, branch: sweep.dual } : undefined;
  };
  return {
    get trackClass(): string {
      return track().class ?? "";
    },
    get trackStyle(): ViewStyle {
      return track().rest ?? {};
    },
    get indicatorClass(): string {
      const width = dual() ? "w-2/5" : "w-1/3";
      return joinClass(indeterminate() ? width : glide(), fill().class) ?? "";
    },
    get indicatorStyle(): ViewStyle {
      const body = fill().rest ?? {};
      if (!indeterminate()) return { ...body, translate: remaining(read(value) ?? 0) };
      const useDual = dual();
      if (useDual) {
        return {
          ...body,
          transform: [{ translateX: useDual.branch.lead.mul(useDual.sweep.travel) }],
        };
      }
      const sweep = read(o?.sweep);
      return sweep
        ? { ...body, transform: [{ translateX: sweep.sweep.mul(sweep.travel) }] }
        : { ...body, translate: "100% 0" };
    },
    get secondary(): BarLook["secondary"] {
      const useDual = dual();
      if (!useDual) return undefined;
      const h = height();
      const body = fill().rest ?? {};
      return {
        trackStyle: {
          position: "absolute",
          top: 0,
          start: 0,
          end: 0,
          height: h,
          borderRadius: grooveRadius(h),
          overflow: "hidden",
          pointerEvents: "none",
        },
        indicatorClass: joinClass("w-3/5", fill().class) ?? "",
        indicatorStyle: {
          ...body,
          transform: [{ translateX: useDual.branch.follow.mul(useDual.sweep.travel) }],
        },
      };
    },
  };
}

/**
 * A determinate fill's classes: the whole track's width, slid back by what
 * is left to do (`barRemaining`), so a new value glides there over the theme's
 * `motion.instant` (and a new tone fades in); the track clips it. At once with reduced motion.
 */
const glide = (): string => `w-full ${motionClass(["transform", "colors"])}`;

/** A determinate fill's `translate` for `value` percent (0 to 100). */
const remaining = (value: number): string => `${clamp(value) - 100}% 0`;

/** A percentage held between 0 and 100. */
const clamp = (value: number): number => Math.max(0, Math.min(100, value));
