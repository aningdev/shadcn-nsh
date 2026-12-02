// A pressable: a region that owns its look and gets only the feedback of a press — the sink, the
// pointer's hover and the keyboard's ring.

import type { JSX, StyleProp, ViewStyle } from "nsh";
import { split } from "nsh";
import { Button as BaseButton, type ButtonProps as BaseButtonProps } from "nsh/base";

import { colors, feedback, rounded, shape } from "../theme";
import { pressSink, pressTransition } from "./lib/motion";
import {
  PressStretchContent,
  pressStretch,
  pressStretchControl,
  pressStretchOwnsPress,
  withoutPressTransform,
} from "./lib/press-stretch";
import { AsText, type Live, read } from "./lib/utils";

/** Options of `pressableLook`. */
interface PressableLookOptions {
  /** No hover and no press feedback. */
  disabled?: Live<boolean | undefined>;
  /** How far a press sinks it, over the look's 98% (a big picture at 80% reads as pressed). */
  scale?: Live<number | undefined>;
  /** More style (a padding, a background, a radius), over the look's. */
  style?: Live<ViewStyle | undefined>;
}

/**
 * A pressable region in the feedback of `pressableLook`: a whole row, a picture, a paragraph —
 * `nsh/base`'s Button, which owns presses, the disabled state and the role, with nothing drawn
 * on it. Every base prop passes through (`role`, `selected`, `hitSlop`, `onPress`…); `class` and
 * `classList` pass through, and the style props go over the look's. A string child is text in the
 * theme's text color and, unless `accessibilityLabel` says otherwise, the region's name for screen
 * readers; children drawn as given derive no name, so an icon alone needs one.
 */
export type PressableProps = Omit<BaseButtonProps, "children"> & {
  /** A string is the label; anything else is drawn as given. */
  children?: string | JSX.Element;
  /** How far a press sinks it: 98% by default, and none at 1.
   * @default 0.98
   */
  scale?: number;
};

/** A region that takes presses and shows only that it did. */
export function Pressable(props: PressableProps) {
  const [, rest] = split(props, [
    "children",
    "scale",
    "class",
    "classList",
    "style",
    "hoverStyle",
    "activeStyle",
    "focusVisibleStyle",
    "onPressDown",
    "onPressUp",
  ]);
  const look = pressableLook({ disabled: () => props.disabled, scale: () => props.scale });
  const stretch = pressStretch({ sink: () => props.scale ?? SINK });
  // The page's ink, read where it is drawn: a bare Text is nsh's black.
  const content = <AsText style={{ color: colors.foreground }}>{props.children}</AsText>;
  return (
    <BaseButton
      {...rest}
      {...pressStretchControl(stretch, props, look)}
      class={props.class}
      classList={props.classList}
    >
      <PressStretchContent
        stretch={stretch}
        layout={contentLayout(props.style)}
        layoutClass={contentLayoutClass(props.class)}
      >
        {content}
      </PressStretchContent>
    </BaseButton>
  );
}

/** The keys of a region's style that lay out its children, not the region itself. */
const CONTENT_LAYOUT = [
  "flexDirection",
  "flexWrap",
  "alignItems",
  "justifyContent",
  "alignContent",
  "gap",
  "rowGap",
  "columnGap",
] as const;

/**
 * The layout of the stretch's counter-scaled wrapper: it fills the region and lays the children
 * out as the app's `style` lays out the region's, so a row stays a row with the stretch on.
 */
function contentLayout(style: StyleProp<ViewStyle>): ViewStyle {
  const layout: Record<string, unknown> = { flexGrow: 1, alignSelf: "stretch" };
  const visit = (part: StyleProp<ViewStyle>) => {
    if (Array.isArray(part)) for (const item of part) visit(item as StyleProp<ViewStyle>);
    else if (part && typeof part === "object") {
      for (const key of CONTENT_LAYOUT) if (key in part) layout[key] = (part as ViewStyle)[key];
    }
  };
  visit(style);
  return layout as ViewStyle;
}

/** The classes of a region's `class` that lay out its children: the same keys as `CONTENT_LAYOUT`. */
const CONTENT_LAYOUT_CLASS =
  /^(flex-(row|col)(-reverse)?|flex-(wrap|nowrap|wrap-reverse)|items-|justify-|content-|gap-)/;

function contentLayoutClass(value: string | undefined): string | undefined {
  const layout = value?.split(/\s+/).filter((name) => CONTENT_LAYOUT_CLASS.test(name));
  return layout?.length ? layout.join(" ") : undefined;
}

/** How far a press sinks a pressable: less than a button's, since the region is bigger. */
const SINK = 0.98;

/**
 * A pressable's feedback, and nothing else: no fill, no padding, no height. At rest it is what
 * its content draws, on the page's surface; `shape.control` shapes the keyboard's ring to the
 * region's corners (a `style` with its own radius moves the ring with it). Under the pointer it
 * takes the lightest hover fill the theme has (a whisper of the text color); pressed it sinks to
 * `scale` (98% by default, none with reduced motion); with the keyboard on it,
 * `feedback.focusRing()`.
 */
function pressableLook(o?: PressableLookOptions) {
  return {
    get style(): ViewStyle {
      return {
        ...rounded(shape.control),
        ...pressTransition("background-color"),
        ...read(o?.style),
      };
    },
    get hoverStyle(): ViewStyle | undefined {
      return read(o?.disabled) ? undefined : feedback.hoverStyle();
    },
    get activeStyle(): ViewStyle | undefined {
      if (read(o?.disabled)) return undefined;
      const sink = pressSink({ scale: () => read(o?.scale) ?? SINK }).activeStyle;
      const style =
        feedback.pressOverlay > 0 ? { ...feedback.press("surface").activeStyle, ...sink } : sink;
      return pressStretchOwnsPress() ? withoutPressTransform(style) : style;
    },
    get focusVisibleStyle(): ViewStyle {
      return feedback.focusRing();
    },
  };
}
