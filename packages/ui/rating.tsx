// A rating: a score from none to `max`, a star for each. A radio group underneath, so the arrow
// keys move and choose and a screen reader hears a set of radios; `readOnly` shows a score without
// taking one.

import type { ViewStyle } from "nsh";
import { signal, split, Text, View } from "nsh";
import {
  Radio as BaseRatingStar,
  RadioGroup as BaseRating,
  type RadioGroupProps as BaseRatingProps,
} from "nsh/base";
import { t } from "nsh/i18n";

import {
  buttonCorner,
  colors,
  controlHeight,
  feedback,
  iconSize,
  rounded,
  terminal,
  type Tone,
  toneColor,
} from "../theme";
import { disabledClass } from "./lib/feedback";
import { joinFieldState, useFieldControl } from "./lib/field-state";
import { selectionHaptic } from "./lib/haptics";
import { Icon, Star as StarGlyph } from "./lib/icons";
import { baseChange, createControllable, type ChangeDetails, type ChangeReport } from "./lib/state";
import { partTestID, read, type Live } from "./lib/utils";

/**
 * A star's side: `sm` (`iconSize.md`), `default` (`iconSize.lg`), or `lg` one step above the theme's
 * largest icon (scaled by the button `lg`/`default` height ratio).
 */
export type RatingSize = "sm" | "default" | "lg";

/**
 * A row of stars, one as the score: `nsh/base`'s RadioGroup in the look of a rating, so a screen
 * reader hears a set of radios — one tab stop, the arrow keys moving the score — each star named
 * "N of max". Every base prop passes through but `axis` and `children` (a row always); `class`,
 * `classList` and `style` are the set's — in `readOnly`, the picture's — and a `FieldLabel` names
 * the set.
 *
 * The stars are the component's: filled, and in the page's ink (or the `tone`'s), up to the score, an outline before
 * it, and while the pointer rests on a star the stars up to it are filled instead — the score a
 * press would give. `readOnly` shows a score without taking one, and a screen reader hears the
 * score itself rather than a set of radios.
 */
export type RatingProps = Omit<BaseRatingProps, "axis" | "children"> & {
  /** The score (controlled), or `null` for none. Leave it out and the rating keeps the score, from
   * `defaultValue`. */
  value?: number | null;
  /** The score at first, while `value` is not set. */
  defaultValue?: number;
  /** The score changed: the star pressed. The rating sets it when `value` is not set, and reports
   * before it does, so `details.cancel()` keeps the old score. Every change is `nsh/base`'s own, so
   * `details.reason` is `"none"`. */
  onValueChange?: (value: number, details: ChangeDetails) => void;
  /** How many stars, and so the best score.
   * @default 5
   */
  max?: number;
  /** A star's side: `sm` (`iconSize.md`), `default` (`iconSize.lg`), or `lg` one step above.
   * @default "default"
   */
  size?: Live<RatingSize>;
  /** The filled stars' ink: `neutral`, the page's ink, unless set; `primary` the accent as ink, or a
   * status ink (`warning` for the gold stars of a review). A function is read where the stars are
   * drawn.
   * @default "neutral"
   */
  tone?: Live<Tone>;
  /** Show the score without taking one: no star is a control, and a screen reader hears the score
   * in place of a set of radios.
   * @default false
   */
  readOnly?: boolean;
  /** No star can be pressed.
   * @default false
   */
  disabled?: boolean;
  /** What screen readers call the score. Default: the `FieldLabel` of the field it is in. */
  accessibilityLabel?: string | null;
};

/** What a star takes from its rating. */
interface RatingValue {
  /** The score, held inside the stars. */
  score: () => number;
  /** How many stars. */
  total: () => number;
  /** The star under the pointer: the score a press on it would give, or `null` off the stars. */
  preview: () => number | null;
  /** Puts the pointer's star up, or `null` for none. */
  previewAt: (star: number | null) => void;
  /** Asks the rating for a score. */
  change: (value: number, details: ChangeReport) => void;
  /** The rating's own `disabled`. */
  disabled: () => boolean;
  /** The rating's own `readOnly`. */
  readOnly: () => boolean;
  /** The stars' geometry, read where they are drawn. */
  look: ReturnType<typeof ratingLook>;
}

/**
 * A rating with one star as the score: the rating owns the score, a `FieldLabel` names the set, and
 * `readOnly` shows the score instead of taking one.
 */
export function Rating(props: RatingProps) {
  const [, rest] = split(props, [
    "value",
    "defaultValue",
    "onValueChange",
    "max",
    "size",
    "tone",
    "readOnly",
    "disabled",
    "accessibilityLabel",
    "class",
    "classList",
    "style",
  ]);
  const state = createControllable<number | null>({
    get value() {
      return props.value;
    },
    defaultValue: props.defaultValue ?? null,
    // Every change of the rating's gives a score; `null` is only ever the app's value.
    get onValueChange() {
      return (next: number | null, details: ChangeDetails) => {
        if (next !== null) props.onValueChange?.(next, details);
      };
    },
  });
  // The set is a field's one control: its label's text is the set's name. A label press has nothing
  // to do here, so the registration only names it.
  const field = useFieldControl(props, {}, () => undefined);
  const look = ratingLook(
    () => read(props.size),
    () => read(props.tone),
  );
  const total = () => starCount(props.max);
  const score = () => heldScore(state.value() ?? 0, total());
  const preview = signal<number | null>(null);
  const owner: RatingValue = {
    score,
    total,
    preview: () => preview(),
    previewAt: (star) => preview.set(star),
    change: (value, details) => state.setValue(value, details),
    disabled: () => !!props.disabled,
    readOnly: () => !!props.readOnly,
    look,
  };
  const stars = () => Array.from({ length: total() }, (_, index) => index + 1);
  const row = () => (
    <View style={look.style}>
      <Each of={stars()} key="index">
        {(star) => (
          <Star star={star()} owner={owner} testID={partTestID(props.testID, `star-${star()}`)} />
        )}
      </Each>
    </View>
  );
  return (
    <If
      when={owner.readOnly()}
      else={
        <BaseRating
          {...rest}
          axis="horizontal"
          class={props.class}
          classList={props.classList}
          style={props.style}
          accessibilityLabel={field.label()}
          accessibilityDescribedBy={field.describedBy()}
        >
          {row()}
        </BaseRating>
      }
    >
      {/* A score shown, not taken: a picture of a rating, named by the field, with the score it
          says. */}
      <View
        {...rest}
        accessible
        role="image"
        accessibilityLabel={field.label()}
        accessibilityDescribedBy={field.describedBy()}
        accessibilityValue={{
          min: 0,
          max: total(),
          now: score(),
          text: t("ui.rating.score", { value: score(), total: total() }),
        }}
        class={props.class}
        classList={props.classList}
        style={[look.style, props.style ?? null]}
      >
        {row()}
      </View>
    </If>
  );
}

/** One star of a `Rating`: a radio while the score is taken, filled while it is part of the score
 * or of the score the pointer would give. */
function Star(props: { star: number; owner: RatingValue; testID?: string }) {
  const field = joinFieldState({ disabled: () => props.owner.disabled() });
  const look = props.owner.look;
  const filled = () =>
    (props.owner.readOnly()
      ? props.owner.score()
      : (props.owner.preview() ?? props.owner.score())) >= props.star;
  const mark = () => <StarMark filled={filled()} size={look.starSize} ink={look.ink} />;
  const change = () => {
    if (field.disabled() || props.owner.score() === props.star) return;
    selectionHaptic();
    props.owner.change(props.star, baseChange());
  };
  // A pointer paints the score a press would give; a touch screen has none to paint.
  const over = () => props.owner.previewAt(props.star);
  const away = () => {
    if (props.owner.preview() === props.star) props.owner.previewAt(null);
  };
  return (
    <If
      when={props.owner.readOnly()}
      else={
        <BaseRatingStar
          testID={props.testID}
          checked={props.owner.score() === props.star}
          disabled={field.disabled()}
          onChange={change}
          accessibilityLabel={t("ui.rating.star", {
            index: props.star,
            total: props.owner.total(),
          })}
          // A star is a small box: a finger gets the theme's hit target above and below it.
          hitSlop={look.hitSlop}
          class={disabledClass()}
          style={look.starStyle}
          activeStyle={field.disabled() ? undefined : { opacity: feedback.passive.pressedOpacity }}
          focusVisibleStyle={feedback.focusRing()}
          onMouseEnter={over}
          onMouseLeave={away}
        >
          {mark()}
        </BaseRatingStar>
      }
    >
      <View testID={props.testID} style={look.starStyle}>
        {mark()}
      </View>
    </If>
  );
}

/**
 * A star: filled, and in the rating's ink, while it is part of the score (or of the one the pointer
 * paints), an outline in the muted ink before it. A terminal draws no icons, so a star is its mark
 * there, and that is the one place the tree differs: `Text` for the icon.
 */
function StarMark(props: { filled: boolean; size: number; ink: string }) {
  if (terminal) return terminalStar(props.filled, props.ink);
  return (
    <Icon
      icon={StarGlyph}
      size={props.size}
      tint={props.filled ? props.ink : colors.mutedForeground}
      fill={props.filled}
    />
  );
}

// Private looks

/** The most stars a rating has when `max` says nothing usable. */
const RATING_STARS = 5;
/** The room between two stars. */
const RATING_GAP = 4;
const RATING_GAP_SMALL = 2;
const RATING_GAP_LARGE = 6;

/** How many stars `max` asks for: a whole number, at least one. */
function starCount(max: number | undefined): number {
  if (max === undefined) return RATING_STARS;
  const wanted = Math.floor(max);
  return Number.isFinite(wanted) && wanted >= 1 ? wanted : RATING_STARS;
}

/** A score held inside the stars: a whole number from none to all of them. */
function heldScore(value: number, total: number): number {
  return Number.isFinite(value) ? Math.min(total, Math.max(0, Math.round(value))) : 0;
}

/**
 * A rating's look: a row of stars at one size, a star's ink drawn by `StarMark` in the theme's ink
 * roles (`foreground` for the score, or the `tone`'s ink; `mutedForeground` before it). A `default` star is the theme's
 * largest icon and `sm` the middle one; `lg` has no larger icon role, so it continues the icon
 * scale by the button `lg`/`default` height ratio (rounded). A star's box is the star itself, in
 * the theme's corner so its focus ring is the theme's, and the theme's hit target widens it above
 * and below on a touch screen.
 */
function ratingLook(size: () => RatingSize | undefined, tone: () => Tone | undefined) {
  const small = () => size() === "sm";
  const large = () => size() === "lg";
  // The theme stops at `iconSize.lg`; keep the button scale's lg/default ratio above it.
  const largeStar = () => Math.round((iconSize.lg * controlHeight.lg) / controlHeight.md);
  const starSize = () => (small() ? iconSize.md : large() ? largeStar() : iconSize.lg);
  return {
    /** The row: stars at their own size, side by side, as wide as they are. */
    get style(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: small() ? RATING_GAP_SMALL : large() ? RATING_GAP_LARGE : RATING_GAP,
        alignSelf: "flex-start",
      };
    },
    /** One star's box: the star itself, in the theme's corner. */
    get starStyle(): ViewStyle {
      return {
        ...rounded(buttonCorner(small() ? "sm" : large() ? "lg" : "default")),
      };
    },
    /** A filled star's ink: the page's for `neutral`, else the tone's. */
    get ink(): string {
      const t = tone();
      return t === undefined || t === "neutral" ? colors.foreground : toneColor(t);
    },
    /** A star's side, in points. */
    get starSize(): number {
      return starSize();
    },
    /** A finger's room around a star: the theme's hit target above and below it. */
    get hitSlop(): { top: number; bottom: number } | undefined {
      const slop = feedback.touchSlop(starSize());
      return slop === undefined ? undefined : { top: slop, bottom: slop };
    },
  };
}

// Terminal

/** A star where a terminal draws no icons: `★` for one in the score, `☆` for one before it. */
function terminalStar(filled: boolean, ink: string) {
  return <Text style={{ color: filled ? ink : colors.mutedForeground }}>{filled ? "★" : "☆"}</Text>;
}
