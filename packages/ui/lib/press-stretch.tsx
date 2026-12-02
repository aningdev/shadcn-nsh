// Press stretch and follow: a control that grows along a mouse drag and leans toward the pointer
// while pressed, read from the theme's `feedback.press.stretch` / `feedback.press.follow`.
import type { JSX, MouseEvent, ViewProps, ViewRef, ViewStyle } from "nsh";
import { createAnimatedValue, effect, reduceMotion, View } from "nsh";

import { motion, press, terminal } from "../../theme";
import { type Live, read } from "./utils";

/**
 * Options of `pressStretch`.
 */
export interface PressStretchOptions {
  /** Use the theme's compact press depth (`press.compactScale`) rather than a button's. */
  readonly compact?: boolean;
  /** The depth this press sinks to, read each time it starts (a pressable's own `scale`). */
  readonly sink?: Live<number | undefined>;
}

/**
 * The mouse channel and the transform of one control's press stretch. Create it in the shell's
 * body, feed `down` / `up` from the base control's press callbacks, spread `pointerProps` on the
 * base control itself, put `surfaceStyle` on the control and `contentStyle` on a `View` around its
 * content (the counter-scale that keeps the label upright). `on` is false where the theme asks for
 * no stretch and follow, or the user asks for less motion; no wrapper or content view is drawn
 * then, so the tree and layout are the plain control's.
 *
 * Only a mouse has a position to follow: a touch, keyboard or screen-reader press has no pointer,
 * and takes the theme's sink (`press.scale` / `press.compactScale`), the same as a theme that sets
 * both values to `0`.
 */
export interface PressStretch {
  /** Whether the theme asks for a stretch and motion is allowed: draw the content counter-scale. */
  readonly on: boolean;
  /** A press went down: measure the control, then grow toward the mouse pointer the press is at. */
  readonly down: () => void;
  /** The press ended (released, moved away or cancelled): spring every value back to rest. */
  readonly up: () => void;
  /** The control's transform: travel toward the pointer and scale along the drag. */
  readonly surfaceStyle: ViewStyle;
  /** The content's counter-scale: the surface stretches, the label keeps its resting size. */
  readonly contentStyle: ViewStyle;
  /** The mouse handlers for the base control: a drag follows the pointer, release springs back. */
  readonly pointerProps: Pick<ViewProps, "onMouseMove" | "onMouseUp">;
  /** The base control's `ref`: its own box, measured once per press. */
  readonly attach: (view: ViewRef | null) => void;
}

/**
 * Whether `feedback.press.stretch` / `follow` own the press transform: the shell's animated
 * transform then carries the sink too, and a look leaves `transform` out of its `activeStyle`.
 */
export function pressStretchOwnsPress(): boolean {
  return !terminal && (press.stretch !== 0 || press.follow !== 0);
}

/** A look's press style with `transform` left out: the animated stretch drives it instead. */
export function withoutPressTransform(style: ViewStyle | undefined): ViewStyle | undefined {
  if (!style || style.transform === undefined) return style;
  const next = { ...style };
  delete next.transform;
  return next;
}

/**
 * The press stretch of one control, from the active theme. With a mouse down, the transform follows
 * `travel = follow × d/(d + h)` toward the pointer and `scaleX/Y = sink + stretch × |ux|/|uy| ×
 * d/(d + h)` along the drag, where `d` is the pointer's distance from the control's middle and `h`
 * half its smaller side; release and cancellation spring back over `motion.presets.press`.
 */
export function pressStretch(o?: PressStretchOptions): PressStretch {
  const travelX = createAnimatedValue(0);
  const travelY = createAnimatedValue(0);
  const scaleX = createAnimatedValue(1);
  const scaleY = createAnimatedValue(1);
  const inverseX = createAnimatedValue(1);
  const inverseY = createAnimatedValue(1);

  let view: ViewRef | null = null;
  let pressed = false;
  let pointer: { x: number; y: number } | null = null;
  let middle = { x: 0, y: 0 };
  let reach = 0;
  // A measure is async: a press that ends (or a newer press) makes its answer stale.
  let epoch = 0;

  const sink = () => {
    const own = read(o?.sink);
    if (own !== undefined) return own;
    return o?.compact ? press.compactScale : press.scale;
  };

  const spring = () => motion.pressSpring ?? motion.spring;

  const animateTo = (value: ReturnType<typeof createAnimatedValue>, target: number) => {
    const physics = spring();
    if (physics) void value.spring(target, physics);
    else value.set(target);
  };

  const rest = () => {
    const base = sink();
    scaleX.set(base);
    scaleY.set(base);
    inverseX.set(1 / base);
    inverseY.set(1 / base);
  };

  const apply = () => {
    if (!pressed) return;
    const at = pointer;
    if (!at) {
      rest();
      return;
    }
    const dx = at.x - middle.x;
    const dy = at.y - middle.y;
    const d = Math.hypot(dx, dy);
    const share = d === 0 ? 0 : d / (d + Math.max(reach, 1));
    const ux = d === 0 ? 0 : dx / d;
    const uy = d === 0 ? 0 : dy / d;
    const base = sink();
    const stretch = press.stretch;
    const follow = press.follow;
    const nextX = base + stretch * Math.abs(ux) * share;
    const nextY = base + stretch * Math.abs(uy) * share;
    travelX.set(ux * follow * share);
    travelY.set(uy * follow * share);
    scaleX.set(nextX);
    scaleY.set(nextY);
    inverseX.set(1 / nextX);
    inverseY.set(1 / nextY);
  };

  const measure = (then: () => void) => {
    const current = epoch;
    if (!view) {
      then();
      return;
    }
    void view.measure().then((box) => {
      if (current !== epoch || !box) return;
      const width = box.bounds.size.width;
      const height = box.bounds.size.height;
      middle = {
        x: box.pagePosition.x + width / 2,
        y: box.pagePosition.y + height / 2,
      };
      reach = Math.min(width, height) / 2;
      then();
    });
  };

  const at = (x: number, y: number) => {
    pointer = { x, y };
    if (pressed) apply();
  };

  const on = () => !terminal && !reduceMotion() && (press.stretch !== 0 || press.follow !== 0);

  const down = () => {
    if (!on() || pressed) return;
    pressed = true;
    epoch += 1;
    measure(() => {
      if (!pressed) return;
      const base = sink();
      animateTo(scaleX, base);
      animateTo(scaleY, base);
      animateTo(inverseX, 1 / base);
      animateTo(inverseY, 1 / base);
      apply();
    });
  };

  const up = () => {
    // A mouse that never pressed must not leave a point for the next press to use.
    pointer = null;
    if (!pressed) return;
    pressed = false;
    epoch += 1;
    animateTo(travelX, 0);
    animateTo(travelY, 0);
    animateTo(scaleX, 1);
    animateTo(scaleY, 1);
    animateTo(inverseX, 1);
    animateTo(inverseY, 1);
  };

  // A theme that stops asking for the stretch (or a user who asks for less motion) releases the
  // press: no value of the old press may survive into the drawn tree.
  effect(() => {
    if (!on()) up();
  });

  return {
    get on() {
      return on();
    },
    down,
    up,
    get surfaceStyle(): ViewStyle {
      if (!on()) return {};
      return {
        transform: [{ translateX: travelX }, { translateY: travelY }, { scaleX }, { scaleY }],
        // The animated values own the transform; the rest of a press still eases over
        // `motion.state` as the look states it.
        transitionProperty: "background-color, border-color, box-shadow, opacity",
      };
    },
    get contentStyle(): ViewStyle {
      if (!on()) return {};
      return { transform: [{ scaleX: inverseX }, { scaleY: inverseY }] };
    },
    get pointerProps() {
      return {
        onMouseMove: (e: MouseEvent) => {
          if (e.pressedButton !== null) at(e.pagePosition.x, e.pagePosition.y);
        },
        onMouseUp: up,
      };
    },
    attach(next) {
      view = next;
    },
  };
}

/**
 * The control's `ref` and mouse handlers, composed with the ones the caller passed: the stretch
 * measures through the ref, follows the mouse and springs back on release, and never drops a
 * caller's own ref or handlers.
 */
export function pressStretchHost(
  stretch: PressStretch,
  props: Pick<ViewProps, "ref" | "onMouseMove" | "onMouseUp">,
): Pick<ViewProps, "ref" | "onMouseMove" | "onMouseUp"> {
  return {
    ref: (view) => {
      stretch.attach(view);
      if (typeof props.ref === "function") props.ref(view);
    },
    onMouseMove: (e: MouseEvent) => {
      stretch.pointerProps.onMouseMove?.(e);
      props.onMouseMove?.(e);
    },
    onMouseUp: (e: MouseEvent) => {
      stretch.pointerProps.onMouseUp?.(e);
      props.onMouseUp?.(e);
    },
  };
}

/**
 * A control's content, counter-scaled while the surface stretches so the label keeps its resting
 * size. `layout` is the row (or column) the label would have been laid out in on its own.
 */
export function PressStretchContent(props: {
  /** The stretch to counter-scale for. */
  stretch: PressStretch;
  /** The content's own layout: direction, alignment and gap. */
  layout?: ViewStyle;
  children?: JSX.Element;
}) {
  return <View style={[props.layout ?? null, props.stretch.contentStyle]}>{props.children}</View>;
}
