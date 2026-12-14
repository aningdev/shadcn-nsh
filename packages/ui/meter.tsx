// A meter: a reading within a known range, on the shared bar. A `Meter` draws the bar, a
// `MeterLabel` names it and a `MeterValue` prints the reading.

import type { JSX, TextProps, TextStyle, ViewProps, ViewStyle } from "nsh";
import { context, split, Text, View } from "nsh";
import { Progress as BaseProgress } from "nsh/base";

import { colors, font, type Tone, toneColor } from "../theme";
import { joinClass, lookClasses } from "./lib/look";
import { barLook } from "./lib/progress-look";
import { controlSize } from "./lib/sizes";
import { partTestID } from "./lib/utils";

/**
 * A meter's props: a reading `value` within `min` to `max`, and the boundaries the reading is
 * judged by — `low`, `high` and `optimum`, which say where its optimum region is and so which tone
 * the bar takes. Every `nsh` view prop passes through; `class`, `classList` and `style` go over the
 * look's.
 */
export type MeterProps = Omit<ViewProps, "children"> & {
  /** The reading, between `min` and `max`. Outside them it is clamped for the fill and the printed
   * percentage. */
  value: number;
  /** The bottom of the range.
   * @default 0
   */
  min?: number;
  /** The top of the range.
   * @default 100
   */
  max?: number;
  /** Where the low part of the range begins. With `high` and `optimum` it puts the reading in the
   * bar's good, suboptimal or worst region, and so sets the fill's tone. Default `min`. */
  low?: number;
  /** Where the high part of the range begins. Default `max`. */
  high?: number;
  /** The best reading in the range. Default halfway between `min` and `max`, as in HTML's `meter`
   * element. Below `low`, the reading is best at `low` and below; above `high`, best at `high` and
   * above; between them, best between `low` and `high`. */
  optimum?: number;
  /** The bar's height (default the `track` recipe's progress height: 6, 4 or 3). */
  height?: number;
  /** What screen readers hear: the reading as a progress bar's percentage, which this library has
   * no meter role for. */
  accessibilityLabel?: string | null;
  /** The line above the bar: a `MeterLabel` and a `MeterValue`, or the app's own header. */
  children?: JSX.Element;
};

/** A meter's visible name: one line at the header's start, in the page's ink. */
export type MeterLabelProps = TextProps;

/** The reading, printed at the header's end: the value's percentage in the range, unless the app
 * writes its own words. */
export type MeterValueProps = Omit<TextProps, "children"> & {
  /** What the reading says, over the printed percentage: a value with its unit, a sentence. */
  children?: string | JSX.Element;
};

/**
 * A meter, after HTML's `meter` element and UI SDK's `Meter`: a reading within a known range, such
 * as storage used or an account's quota. Its `low`, `high` and `optimum` place the reading in the
 * good, suboptimal or worst region, and the fill takes the theme's `success`, `warning` or
 * `destructive` tone for it; a value outside the range is clamped. Name it with `accessibilityLabel`
 * and put a `MeterLabel` and a `MeterValue` above the bar:
 *
 * ```tsx
 * <Meter value={212} max={256} low={200} high={240} optimum={0} accessibilityLabel="Storage">
 *   <MeterLabel>Storage</MeterLabel>
 *   <MeterValue />
 * </Meter>
 * ```
 *
 * NSH has no `meter` role: the bar is a `nsh/base` Progress under it, so screen readers hear a
 * progress bar and its percentage, not the range or the optimum. For work working toward an end,
 * use a [Progress](./progress).
 */
export function Meter(props: MeterProps) {
  const [, rest] = split(props, [
    "value",
    "min",
    "max",
    "low",
    "high",
    "optimum",
    "height",
    "accessibilityLabel",
    "children",
    "class",
    "classList",
    "style",
  ]);
  const range = () => meterRange(props);
  const percent = () => percentIn(props.value, range());
  const tone = (): Tone => meterTone(props.value, range());
  // The bar's paint reads the reading and its region where it is drawn, so a new value or a new
  // threshold glides the fill there.
  const look = barLook(percent, { height: props.height, tone });
  const root = meterLook.root();
  return (
    <MeterContext.Provider value={{ percent, tone }}>
      <View
        {...rest}
        class={props.class}
        classList={props.classList}
        style={[root, props.style ?? null]}
      >
        {(() => {
          // Read here, inside the provider, so the parts built see it (and once: each read builds
          // the children again).
          const header = props.children;
          return header === undefined ? null : <View style={meterLook.header()}>{header}</View>;
        })()}
        <BaseProgress
          testID={partTestID(props.testID, "bar")}
          value={percent()}
          accessibilityLabel={props.accessibilityLabel}
          trackClass={look.trackClass}
          trackStyle={look.trackStyle}
          indicatorClass={look.indicatorClass}
          indicatorStyle={look.indicatorStyle}
        />
      </View>
    </MeterContext.Provider>
  );
}

/** A meter's name, at the start of the line above its bar. */
export function MeterLabel(props: MeterLabelProps) {
  const [, rest] = split(props, ["children", "class", "classList", "style"]);
  const ink = () => lookClasses(meterLook.label());
  return (
    <Text
      {...rest}
      class={joinClass(ink().class, props.class)}
      classList={props.classList}
      style={[ink().rest, props.style ?? null]}
    >
      {props.children}
    </Text>
  );
}

/**
 * A meter's reading, at the end of the line above its bar: the value as its percentage of the
 * range (`83%`), or the app's own words as `children`. A reading off its optimum is printed in its
 * region's ink.
 */
export function MeterValue(props: MeterValueProps) {
  const ctx = MeterContext();
  const [, rest] = split(props, ["children", "class", "classList", "style"]);
  const ink = () => lookClasses(meterLook.valueInk(ctx?.tone() ?? "success"));
  const type = meterLook.valueType();
  return (
    <Text
      {...rest}
      class={joinClass(ink().class, props.class)}
      classList={props.classList}
      style={[type, ink().rest, props.style ?? null]}
    >
      {props.children ?? (() => (ctx ? valueText(ctx.percent()) : "NOCtx"))}
    </Text>
  );
}

// Private helpers

/** What a `MeterLabel` and a `MeterValue` read from their `Meter`. */
interface MeterContextValue {
  /** Where the reading sits in its range, 0 to 100. */
  percent: () => number;
  /** The region the reading is in: the fill's tone, and a bad reading's ink. */
  tone: () => Tone;
}

const MeterContext = context<MeterContextValue | null>(null);

/** A meter's range, its boundaries held inside it and its optimum defaulted to the midpoint. */
interface MeterRange {
  min: number;
  max: number;
  low: number;
  high: number;
  optimum: number;
}

/** The range a `Meter` states, with HTML's defaults for what it leaves out. */
function meterRange(props: MeterProps): MeterRange {
  const min = props.min ?? 0;
  const max = Math.max(props.max ?? 100, min);
  const low = clamp(props.low ?? min, min, max);
  const high = clamp(props.high ?? max, min, max);
  const optimum = clamp(props.optimum ?? (min + max) / 2, min, max);
  return { min, max, low, high, optimum };
}

/** Where `value` sits between the range's ends, 0 to 100, clamped to them. */
function percentIn(value: number, range: MeterRange): number {
  const span = range.max - range.min;
  if (span <= 0) return 100;
  return clamp(((value - range.min) / span) * 100, 0, 100);
}

/**
 * The tone a reading takes, by HTML's `meter` regions: the optimum region is `success`, the
 * suboptimal one `warning`, and the worst `destructive`.
 */
function meterTone(value: number, range: MeterRange): Tone {
  const reading = clamp(value, range.min, range.max);
  if (range.optimum < range.low) {
    if (reading <= range.low) return "success";
    return reading <= range.high ? "warning" : "destructive";
  }
  if (range.optimum > range.high) {
    if (reading >= range.high) return "success";
    return reading >= range.low ? "warning" : "destructive";
  }
  return reading < range.low || reading > range.high ? "warning" : "success";
}

/** A reading as the percentage a `MeterValue` prints: rounded, with the percent sign. */
const valueText = (percent: number): string => `${Math.round(percent)}%`;

/** A number held between `min` and `max`. */
const clamp = (value: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, value));

/** A meter's parts as the styles they wear. */
interface MeterLook {
  /** The block: the header's line over the bar, a short gap between them. */
  root(): ViewStyle;
  /** The line above the bar: the label at its start, the reading at its end, their baselines
   * aligned. */
  header(): ViewStyle;
  /** The label's type: the theme's label role in the page's ink, taking the room the reading
   * leaves. */
  label(): TextStyle;
  /** The reading's type: the detail role, its digits a fixed width. */
  valueType(): TextStyle;
  /** The reading's ink: muted in the optimum region, the region's own ink off it. */
  valueInk(tone: Tone): TextStyle;
}

/** A meter's look: the label line over a bar on the shared `track`. */
const meterLook: MeterLook = {
  root: (): ViewStyle => ({
    flexDirection: "column",
    gap: 6,
    minWidth: 0,
  }),
  header: (): ViewStyle => ({
    flexDirection: "row",
    alignItems: "baseline",
    gap: 8,
  }),
  label: (): TextStyle => ({
    flex: 1,
    minWidth: 0,
    fontSize: controlSize.label,
    fontWeight: font.weight("label"),
    color: colors.foreground,
    numberOfLines: 1,
  }),
  valueType: (): TextStyle => ({
    flexShrink: 0,
    fontSize: controlSize.detail,
    fontVariant: ["tabular-nums"],
    textAlign: "end",
  }),
  valueInk: (tone: Tone): TextStyle => ({
    color: tone === "success" ? colors.mutedForeground : toneColor(tone),
  }),
};
