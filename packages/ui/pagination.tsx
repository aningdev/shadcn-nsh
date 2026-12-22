// A pagination: `Pagination` wearing its item look, `paginationArrows` by default.
// Derived from NSH examples/nsh-gallery-ui (Apache-2.0, © Longbridge); modified. See NOTICE.

import type { JSX, TextStyle } from "nsh";
import { split, Text, View } from "nsh";
import {
  Pagination as BasePagination,
  type PaginationItemState,
  type PaginationProps as BasePaginationProps,
} from "nsh/base";

import {
  buttonCorner,
  colors,
  control,
  pairedInk,
  rounded,
  stroke,
  terminal,
  controlFace,
} from "../theme";
import { disabledClass, fillInkClass, focusRingClass, pressedClass } from "./lib/feedback";
import { fieldSize } from "./lib/field-look";
import { ChevronRight, Icon } from "./lib/icons";
import { inkClass, joinClass, lookClasses, strokeWidthClass } from "./lib/look";
import { buttonStateTransition } from "./lib/motion";
import { tabularNumerals } from "./lib/numerals";
import { createControllable, type ChangeDetails } from "./lib/state";
import { typeClass } from "./lib/typography";
import { pointer } from "./lib/utils";

/** A pagination's variants: `default`, quiet items; `outline`, an edge on each. */
export type PaginationVariant = "default" | "outline";

/** A pagination's sizes: `sm`, tighter items so five-digit pages fit one line; `md`; `lg`,
 * larger items. */
export type PaginationSize = "sm" | "md" | "lg";

/**
 * `nsh/base`'s Pagination with its item look and `paginationArrows` by default, and a page of its
 * own while the app leaves `page` out. Every base prop passes through.
 */
export type PaginationProps = Omit<BasePaginationProps, "onChange" | "page"> & {
  /** The page shown, from 1 (controlled: the app owns it and sets it in `onPageChange`). */
  page?: number;
  /** The page it starts on, while the app leaves `page` out.
   * @default 1
   */
  defaultPage?: number;
  /** The page the user went to; `details` says how (`reason: "none"`: `nsh/base` carries no reason
   * for a pager's move, and has already committed it, so `cancel()` does nothing). */
  onPageChange?: (page: number, details: ChangeDetails) => void;
  /** `default`: quiet items; `outline`: an edge on Previous and Next (or every item on touch).
   * @default "default"
   */
  variant?: PaginationVariant;
  /** `sm`: 28 points at least with less padding, so a row of five-digit pages fits one line;
   * `md`: the item's usual width; `lg`: a larger item, a step above md. Touch keeps at
   * least 44 points.
   * @default "md"
   */
  size?: PaginationSize;
};

/** What a page of the pager is (`current`, `disabled`…), from `nsh/base`. */
export type { PaginationItemState };

/** A pager of page numbers and arrows. */
export function Pagination(props: PaginationProps) {
  const [, rest] = split(props, [
    "page",
    "defaultPage",
    "variant",
    "size",
    "itemClass",
    "itemStyle",
    "renderItem",
    "onPageChange",
  ]);
  // The app's page while it gives one; the pager's own otherwise, moved by an item's press.
  const state = createControllable<number>({
    get value() {
      return props.page;
    },
    defaultValue: props.defaultPage ?? 1,
    onValueChange: (page, details) => props.onPageChange?.(page, details),
  });
  return (
    <BasePagination
      {...rest}
      page={state.value()}
      onChange={({ page }) => state.setValue(page, { reason: "none" })}
      itemClass={joinClass(
        paginationItemClass({ variant: props.variant, size: props.size }),
        props.itemClass,
      )}
      itemStyle={[paginationItemStyle(), props.itemStyle ?? null]}
      renderItem={props.renderItem ?? paginationArrows}
    />
  );
}

// Shared pagination primitives
// `paginationArrows` stays exported: a custom `renderItem` draws the arrows itself.

/** What an item's look takes: the variant and size it draws for. */
interface PaginationItemClassOptions {
  /** `default`: quiet items; `outline`: an edge on each, padded wider. */
  variant?: PaginationVariant;
  /** `sm`: narrower, padded tighter; `md`: the item's usual width; `lg`: wider and taller. */
  size?: PaginationSize;
}

/**
 * A `Pagination`'s `itemClass`, over the component's own numbers and
 * labels: with a pointer its height is the field's height at its step (`fieldSize`, from the
 * theme's `controlHeight`) and it is at least as wide as that; on touch it is at least 44 points
 * (48 for `lg`) each way; `outline` (a compact pager's Previous and Next, or every item on a
 * touch screen) takes the border's edge, padded wider; `sm` is narrower with tighter padding;
 * `lg` steps up and takes `buttonCorner("lg")`.
 */
function paginationItemClass(o?: PaginationItemClassOptions): string {
  const bordered = o?.variant === "outline";
  const tight = o?.size === "sm";
  const large = o?.size === "lg";
  // density: with a pointer an item is the field's height at its step, so it lines up with the
  // fields around it, and at least as wide as it is tall. On touch a finger's target wins: 44
  // points (48 for `lg`) each way when the field is shorter.
  const field = fieldSize(o?.size).height;
  const side = pointer || terminal ? field : Math.max(field, large ? 48 : 44);
  const width = terminal
    ? tight
      ? "min-w-7"
      : large
        ? "min-w-9"
        : "min-w-8"
    : `min-w-[${side}px]`;
  const height = `h-[${side}px]`;
  const padding = tight
    ? "px-1"
    : large
      ? bordered
        ? "px-4"
        : "px-3"
      : bordered
        ? "px-3"
        : "px-2";
  // `outline` edges every item with the control's own edge. The current page is where the reader
  // is, not a value picked from a list: it is lit as a primary button is, its fill, edge and ink.
  const edge = `${strokeWidthClass("all", stroke.control)} ${bordered ? "border-border" : "border-transparent"}`;
  return [
    lookClasses(rounded(buttonCorner(large ? "lg" : "md"))).class,
    width,
    height,
    padding,
    pageItem(),
    edge,
    currentPage("selected"),
    // `selected:` ranks below `hover:`: under the pointer the current page stays lit, not the
    // list's hover fill under the primary ink.
    currentPage("selected:hover"),
  ]
    .filter(Boolean)
    .join(" ");
}

/**
 * A `Pagination`'s items (its `renderItem`): Previous and Next as chevrons
 * (their accessibility labels name them), so a row of pages fits a phone's
 * width; a page its number, tabular; an ellipsis `…`. A terminal's chevrons
 * are glyphs.
 */
export function paginationArrows(item: PaginationItemState): JSX.Element {
  if (item.kind === "page") return <Text class={tabularNumerals}>{String(item.page)}</Text>;
  if (item.kind === "ellipsis") return <Text>…</Text>;
  // A terminal draws no icons: Previous and Next are glyphs.
  if (terminal) return terminalArrow(item.kind === "previous");
  return (
    <View style={item.kind === "previous" ? { transform: [{ rotate: "180deg" }] } : undefined}>
      <Icon icon={ChevronRight} size={arrowSize} tint={colors.foreground} />
    </View>
  );
}

// Private helpers & looks

/** The side of an arrow's chevron: 14 points with a pointer, 16 on a touch screen.
 *
 * density: no `iconSize` step is 14/16 (`sm` is 12/16, `md` 16/20). */
const arrowSize = pointer ? 14 : 16;

/** What every pagination item shares, as shadcn's `PaginationLink` is a button: a ghost one (quiet
 * until hovered) whose current page is lit as a primary button (its fill, edge and ink), the ends dimmed (`disabled:`), the focus ring's outline. Under the pointer the fill is the
 * list's hover and the label the ink paired with it (`hover:text-…`, `accent-foreground` only where
 * a theme hovers in solid `accent`); at rest it is the text's (`paginationItemStyle`). */
const pageItem = () =>
  [
    `flex-row items-center justify-center gap-1 ${typeClass("label", "body")} text-foreground`,
    control("list").hoverClass,
    fillInkClass(pairedInk(control("list").hover, "accent"), "hover"),
    pressedClass(),
    disabledClass(),
    focusRingClass(),
  ]
    .filter(Boolean)
    .join(" ");

/** The current page lit as a primary button (its fill, edge and ink), every class under `state`. */
const currentPage = (state: string) =>
  [lookClasses(controlFace("primary").style).class, inkClass(controlFace("primary").ink)]
    .join(" ")
    .split(/\s+/)
    .filter(Boolean)
    .map((name) => `${state}:${name}`)
    .join(" ");

/** A `Pagination` item's button state transition. The corners are in the item's `class`
 * (`paginationItemClass`), over the look's `buttonCorner("md")`. */
const paginationItemStyle = (): TextStyle => buttonStateTransition() as TextStyle;

// Terminal

/** Previous and Next where a terminal draws no icons: `‹` and `›` in the muted ink. */
function terminalArrow(previous: boolean) {
  return <Text class="text-muted-foreground">{previous ? "‹" : "›"}</Text>;
}
