// A carousel: the look (arrows, the pagination's pill and its dots) and the parts on `nsh/base`'s
// carousel.
// Derived from NSH examples/nsh-gallery-ui (Apache-2.0, © Longbridge); modified. See NOTICE.

import type { JSX, StyleProp, ViewStyle } from "nsh";
import { split, Text, View } from "nsh";
import {
  Carousel as BaseCarousel,
  CarouselContent as BaseContent,
  CarouselItem as BaseItem,
  CarouselNext as BaseNext,
  CarouselPagination as BasePagination,
  CarouselPaginationItem as BasePaginationItem,
  CarouselPrevious as BasePrevious,
  type CarouselContentProps as BaseContentProps,
  type CarouselItemProps as BaseItemProps,
  type CarouselNextProps as BaseNextProps,
  type CarouselPaginationItemProps as BasePaginationItemProps,
  type CarouselPaginationProps as BasePaginationProps,
  type CarouselPreviousProps as BasePreviousProps,
  type CarouselProps as BaseCarouselProps,
} from "nsh/base";
import { t } from "nsh/i18n";

import { colors, feedback, rounded, stroke, surface, terminal } from "../theme";
import { disabledStyle } from "./lib/feedback";
import { ChevronLeft, Icon } from "./lib/icons";
import { inkClass, joinClass, lookClasses } from "./lib/look";
import { pressTransition } from "./lib/motion";
import { baseChange, type ChangeDetails } from "./lib/state";
import { MaterialLayer, classCornerStyle, hostMaterial } from "./lib/surface";
import { type Live, pointer, read } from "./lib/utils";

/** `nsh/base`'s Carousel: index, looping and swipes are base's; this adds the look around it. */
export type CarouselProps = Omit<BaseCarouselProps, "onChange"> & {
  /** The slide shown changed: its index, and `details` (`reason: "none"`: `nsh/base` carries no
   * reason for a move). */
  onChange?: (index: number, details: ChangeDetails) => void;
};

/** The snap viewport the slides scroll in. */
export type CarouselContentProps = BaseContentProps;

/** One slide: one slide per view unless the app gives it a width. */
export type CarouselItemProps = BaseItemProps;

/** An arrow's options: `glass` over a photo, and its `diameter`. */
export type CarouselArrowProps = CarouselArrowOptions;

/** The dot row, with the pill that travels to the slide shown. */
export type CarouselPaginationProps = BasePaginationProps;

/** One dot: `index` says which slide it stands for, and names it for screen readers. */
export type CarouselPaginationItemProps = BasePaginationItemProps;

/** The previous arrow, with the look's options. */
export type CarouselPreviousProps = BasePreviousProps & CarouselArrowOptions;

/** The next arrow, with the look's options. */
export type CarouselNextProps = BaseNextProps & CarouselArrowOptions;

/** Slides and controls the app lays out around it. */
export function Carousel(props: CarouselProps) {
  const [, rest] = split(props, ["class", "classList", "style", "onChange"]);
  return (
    <BaseCarousel
      {...rest}
      onChange={(event) => props.onChange?.(event.index, baseChange())}
      class={props.class}
      classList={props.classList}
      style={[{ gap: 8, alignSelf: "stretch" }, props.style ?? null]}
    />
  );
}

/** The viewport the slides snap in. */
export function CarouselContent(props: CarouselContentProps) {
  const [, rest] = split(props, ["class", "classList", "style"]);
  return (
    <BaseContent
      {...rest}
      class={props.class}
      classList={props.classList}
      style={[{ minHeight: 48, alignSelf: "stretch" }, props.style ?? null]}
    />
  );
}

/** One slide. */
export function CarouselItem(props: CarouselItemProps) {
  const [, rest] = split(props, ["class", "classList", "style"]);
  return (
    <BaseItem
      {...rest}
      class={joinClass("w-full", props.class)}
      classList={props.classList}
      style={[
        { flexShrink: 0, alignItems: "center", justifyContent: "center" },
        props.style ?? null,
      ]}
    />
  );
}

/** The control that goes back a slide: `glass` and `diameter` shape its look, an arrow unless given a
 * child. */
export function CarouselPrevious(props: CarouselPreviousProps) {
  const [, rest] = split(props, [
    "glass",
    "diameter",
    "class",
    "classList",
    "style",
    "hoverStyle",
    "activeStyle",
    "focusVisibleStyle",
    "disabledStyle",
    "children",
    "accessibilityLabel",
  ]);
  const look = carouselArrowLook({
    glass: () => props.glass,
    diameter: () => props.diameter,
  });
  return (
    <BasePrevious
      {...look.props}
      {...rest}
      accessibilityLabel={props.accessibilityLabel ?? t("ui.carousel.previous")}
      class={joinClass(look.class, props.class)}
      classList={props.classList}
      style={[look.style, props.style ?? null]}
      hoverStyle={[look.hoverStyle, props.hoverStyle ?? null]}
      activeStyle={[look.activeStyle, props.activeStyle ?? null]}
      focusVisibleStyle={[look.focusVisibleStyle, props.focusVisibleStyle ?? null]}
      disabledStyle={[look.disabledStyle, props.disabledStyle ?? null]}
    >
      <MaterialLayer
        look={() => (props.glass ? surface("glass") : null)}
        corner={() => ({
          ...rounded((props.diameter ?? carouselSizes.arrow) / 2),
          ...classCornerStyle(joinClass(look.class, props.class)),
        })}
      />
      {mergeArrowChild("previous", props.children)}
    </BasePrevious>
  );
}

/** The control that goes on to the next slide: `glass` and `diameter` shape its look, an arrow unless
 * given a child. */
export function CarouselNext(props: CarouselNextProps) {
  const [, rest] = split(props, [
    "glass",
    "diameter",
    "class",
    "classList",
    "style",
    "hoverStyle",
    "activeStyle",
    "focusVisibleStyle",
    "disabledStyle",
    "children",
    "accessibilityLabel",
  ]);
  const look = carouselArrowLook({
    glass: () => props.glass,
    diameter: () => props.diameter,
  });
  return (
    <BaseNext
      {...look.props}
      {...rest}
      accessibilityLabel={props.accessibilityLabel ?? t("ui.carousel.next")}
      class={joinClass(look.class, props.class)}
      classList={props.classList}
      style={[look.style, props.style ?? null]}
      hoverStyle={[look.hoverStyle, props.hoverStyle ?? null]}
      activeStyle={[look.activeStyle, props.activeStyle ?? null]}
      focusVisibleStyle={[look.focusVisibleStyle, props.focusVisibleStyle ?? null]}
      disabledStyle={[look.disabledStyle, props.disabledStyle ?? null]}
    >
      <MaterialLayer
        look={() => (props.glass ? surface("glass") : null)}
        corner={() => ({
          ...rounded((props.diameter ?? carouselSizes.arrow) / 2),
          ...classCornerStyle(joinClass(look.class, props.class)),
        })}
      />
      {mergeArrowChild("next", props.children)}
    </BaseNext>
  );
}

/** The row of dots, and the pill that travels along it to the slide shown. */
export function CarouselPagination(props: CarouselPaginationProps) {
  const [, rest] = split(props, [
    "class",
    "classList",
    "style",
    "indicatorClass",
    "indicatorStyle",
    "accessibilityLabel",
  ]);
  const look = carouselPaginationLook();
  return (
    <BasePagination
      {...rest}
      accessibilityLabel={props.accessibilityLabel ?? t("ui.carousel.choose")}
      class={props.class}
      classList={props.classList}
      style={[look.style, props.style ?? null]}
      indicatorClass={joinClass(look.indicatorClass, props.indicatorClass)}
      indicatorStyle={[look.indicatorStyle, props.indicatorStyle ?? null]}
    />
  );
}

/**
 * One dot of the row: its `index`, and whatever you draw in it — a `CarouselDot`. `nsh/base` marks
 * the item selected while its slide shows, so `selected:` styles apply to it, and `group-selected:`
 * classes under `group` in its `class` apply to the dot: the dot follows the state, no prop does.
 * Given no child it draws nothing.
 */
export function CarouselPaginationItem(props: CarouselPaginationItemProps) {
  const [, rest] = split(props, [
    "class",
    "classList",
    "style",
    "focusVisibleStyle",
    "children",
    "accessibilityLabel",
  ]);
  const look = carouselDotItemLook();
  return (
    <BasePaginationItem
      {...rest}
      accessibilityLabel={props.accessibilityLabel ?? `Slide ${props.index + 1}`}
      class={joinClass(look.class, props.class)}
      classList={props.classList}
      style={[look.style, props.style ?? null]}
      focusVisibleStyle={[look.focusVisibleStyle, props.focusVisibleStyle ?? null]}
    >
      {props.children}
    </BasePaginationItem>
  );
}

/** The dot of a pagination item: a quiet circle that brightens under the
 * pointer and hides under the pill on the slide shown; a glyph, filled on
 * the slide shown, in a terminal. Its item's selected state is what hides or
 * fills it, so a dot keeps no index of its own. */
export function CarouselDot(props: {
  /** Tailwind classes on the dot, after its own. */
  class?: string | null;
  /** Tailwind classes toggled on the dot. */
  classList?: Record<string, boolean | null | undefined>;
  /** Over the dot's look. */
  style?: StyleProp<ViewStyle>;
  /** Its test id, in the app's tests. */
  testID?: string;
}) {
  const [, rest] = split(props, ["class", "classList", "style"]);
  if (terminal) return terminalDot(props);
  // Its fill and its corner are classes, so the app's restyle them; its size and its fade stay
  // style.
  const look = lookClasses({
    width: carouselSizes.dot,
    height: carouselSizes.dot,
    borderRadius: carouselSizes.dot / 2,
    backgroundColor: colors.border,
    ...fade(),
  });
  return (
    <View
      {...rest}
      class={joinClass(
        `group-selected:opacity-0 opacity-[${feedback.passive.restOpacity}] group-hover:opacity-100 ${look.class}`,
        props.class,
      )}
      classList={props.classList}
      style={[look.rest, props.style ?? null]}
    />
  );
}

// Private looks
// The parts wear these; an app that wants a control of its own builds it from the theme.

/** A pointer, where a carousel's controls are compact; a touch screen gets roomier ones. */
/** A carousel's controls: an arrow's diameter and its icon, a pagination dot
 * and the touch-sized item around it. Compact with a pointer, roomier on a
 * touch screen. */
// density: the gallery's carousel controls, 30 / 38 across and 16 / 18 of icon; no `iconSize` step
// is 18, and the dots and their touch targets are the control's own.
const carouselSizes = pointer
  ? { arrow: 30, arrowIcon: 16, dot: 7, hit: 15 }
  : { arrow: 38, arrowIcon: 18, dot: 8, hit: 22 };

/** An arrow's options: `glass` over a photo, and its `diameter`. */
export interface CarouselArrowOptions {
  /** Over a photo: glass (`finish.glass`), so the photo shows through. Changing it redraws a mounted
   * arrow, without taking a new one.
   */
  glass?: boolean;
  /** Its diameter in points, default `carouselSizes.arrow`. Changing it redraws a mounted arrow. */
  diameter?: number;
}

/** An arrow's options as the look takes them: read where the arrow is drawn. */
type LiveArrowOptions = {
  readonly glass: Live<boolean | undefined>;
  readonly diameter: Live<number | undefined>;
};

/**
 * A carousel's arrow, the same under every theme: NSH Gallery's pill, a circle raised on a card
 * or glass over a photo, a chevron of `carouselSizes.arrowIcon` in the text color. Under the
 * pointer it takes the hover fill; pressed it sinks by `press.compactScale`; keyboard focus: `feedback.focusRing({ offset: 2 })`; with
 * nothing to move to it fades to 30%. A terminal sizes it to its glyph.
 */
function carouselArrowLook(o?: LiveArrowOptions) {
  // Fill, edge and corner as classes, so the app's `class` restyles them; the arrow's box, its
  // shadow and its glass stay style. Read where the arrow is drawn, so a theme switch redraws it.
  const face = () => (read(o?.glass) ? surface("glass") : surface("raised"));
  const look = () => {
    const diameter = read(o?.diameter) ?? carouselSizes.arrow;
    return lookClasses({
      width: diameter,
      height: diameter,
      borderRadius: diameter / 2,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: stroke.control,
      ...hostMaterial(face()).style,
      ...fade(),
    });
  };
  const hover = (): ViewStyle => {
    if (feedback.hoverOverlay > 0) {
      return feedback.hoverStyle("foreground");
    }
    return read(o?.glass) ? feedback.hoverStyle() : feedback.hoverSurface();
  };
  const active = (): ViewStyle =>
    feedback.press("surface", { compact: true, ink: "foreground" }).activeStyle;
  return {
    get props() {
      if (terminal) return {};
      return hostMaterial(face()).props;
    },
    get class(): string {
      if (terminal) return "";
      return [
        look().class,
        lookClasses(hover(), "hover").class,
        lookClasses(active(), "active").class,
      ]
        .filter(Boolean)
        .join(" ");
    },
    get style(): ViewStyle {
      if (terminal)
        return { alignItems: "center", justifyContent: "center", flexShrink: 0, ...fade() };
      return look().rest ?? {};
    },
    get hoverStyle(): ViewStyle | undefined {
      return terminal ? hover() : lookClasses(hover()).rest;
    },
    get activeStyle(): ViewStyle | undefined {
      return terminal ? active() : lookClasses(active()).rest;
    },
    get focusVisibleStyle(): ViewStyle {
      return feedback.focusRing({ offset: 2 });
    },
    get disabledStyle(): ViewStyle {
      // The fade is the whole disabled state: `lookClasses` would turn its opacity into a class
      // this getter drops.
      return disabledStyle();
    },
  };
}

/**
 * A `CarouselPagination`'s look: its items in a row, and the indicator, a citrus pill a dot high
 * and two wide that springs to the item of the slide shown, over its dot (`CarouselDot`). Hidden
 * in a terminal, whose dots are glyphs.
 */
function carouselPaginationLook() {
  return {
    style: {
      flexDirection: "row",
      alignItems: "center",
      gap: terminal ? 8 : undefined,
    } satisfies ViewStyle,
    get indicatorClass(): string {
      if (terminal) return "";
      // The pill's fill and corner are classes, so the app's `indicatorClass` restyles it; its
      // place across the row stays style.
      return lookClasses({
        borderRadius: carouselSizes.dot / 2,
        backgroundColor: colors.primary,
      }).class;
    },
    get indicatorStyle(): ViewStyle {
      if (terminal) return { display: "none" };
      const inset = (carouselSizes.hit - carouselSizes.dot) / 2;
      return {
        top: inset,
        bottom: inset,
        marginHorizontal: 1,
      };
    },
  };
}

/** A `CarouselPaginationItem`'s look: a touch-sized item around its dot, the
 * `group` its dot follows, the keyboard's focus ring. */
function carouselDotItemLook() {
  return {
    class: "group",
    style: (terminal
      ? {}
      : {
          width: carouselSizes.hit + 4,
          height: carouselSizes.hit,
          alignItems: "center",
          justifyContent: "center",
          borderRadius: carouselSizes.hit / 2,
        }) satisfies ViewStyle,
    get focusVisibleStyle(): ViewStyle {
      return feedback.focusRing();
    },
  };
}

// Private helpers & looks

/** The properties a carousel control's states change, eased as a press. */
const fade = (): ViewStyle => pressTransition("background-color, border-color, opacity");

// Terminal

/** What an arrow draws when the app gives it no child: a chevron, pointed back for `next`. */
function mergeArrowChild(mark: "previous" | "next", children: JSX.Element | undefined) {
  if (children !== undefined) return children;
  if (terminal) return <Text>{mark === "previous" ? "‹" : "›"}</Text>;
  // Size and tint are read in the JSX, so the chevron follows the appearance (light / dark).
  if (mark === "previous") {
    return <Icon icon={ChevronLeft} size={carouselSizes.arrowIcon} tint={colors.foreground} />;
  }
  return (
    <View style={{ transform: [{ scaleX: -1 }] }}>
      <Icon icon={ChevronLeft} size={carouselSizes.arrowIcon} tint={colors.foreground} />
    </View>
  );
}

/** A pagination dot where a terminal draws no circles: `●` on the slide shown, `○` on the rest.
 * A glyph is not a style, so both are drawn and the item's `group-selected:` classes show one. */
function terminalDot(props: {
  class?: string | null;
  classList?: Record<string, boolean | null | undefined>;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}) {
  const [, rest] = split(props, ["class", "classList", "style"]);
  return (
    <View
      {...rest}
      class={joinClass(undefined, props.class)}
      classList={props.classList}
      style={props.style ?? null}
    >
      <Text class={joinClass(inkClass(colors.mutedForeground), "group-selected:hidden")}>○</Text>
      <Text class={joinClass(inkClass(colors.primaryInk), "hidden group-selected:flex")}>●</Text>
    </View>
  );
}
