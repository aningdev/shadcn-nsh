// The disclosure row and panel an accordion and a collapsible share: one list row that turns a
// chevron, and the room under it.
// Derived from NSH examples/nsh-gallery-ui (Apache-2.0, © Longbridge); modified. See NOTICE.

import type { ViewStyle } from "nsh";

import { listRow, type ListRowOptions } from "./rows";
import { controlSize } from "./sizes";

/** Options of `disclosureTriggerLook`: a row's (`listRow`). */
export type DisclosureTriggerOptions = ListRowOptions;

/**
 * A trigger's props (spread them on an `AccordionTrigger`, or on the row
 * that flips a `Collapsible`): the list's row (`listRow`: its height, the
 * `accent` hover fill reaching past the content, pressed, focus and disabled
 * states; a `RowDivider` among its children above all but the first), with
 * the `group` class, so an accordion's `DisclosureChevron` turns with
 * `group-aria-expanded:`.
 */
export function disclosureTriggerLook(o?: DisclosureTriggerOptions) {
  const row = listRow(o);
  return {
    class: "group",
    get style(): ViewStyle {
      return row.style;
    },
    get hoverStyle(): ViewStyle | undefined {
      return row.hoverStyle;
    },
    get activeStyle(): ViewStyle {
      return row.activeStyle;
    },
    get focusVisibleStyle(): ViewStyle {
      return row.focusVisibleStyle;
    },
    get disabledStyle(): ViewStyle {
      return row.disabledStyle;
    },
  };
}

/** Options of `disclosurePanel`. */
export interface DisclosurePanelOptions {
  /** Room before the content: to line it up with the title, past a leading icon. */
  start?: number;
  /** Room after the content: as much as `start` keeps a row's hover fill (`listRow`) off both
   * edges of the revealed region, which clips what reaches past it. */
  end?: number;
  /** The gap between its lines, default 6. */
  gap?: number;
}

/**
 * A panel's content under its trigger (a view inside an `AccordionPanel`, or
 * a `Collapsible`'s `content`): padded at the bottom, 12 points with a
 * pointer, 14 on a touch screen. The padding is the content's, not the
 * panel's: a revealed panel is zero high while closed.
 */
export function disclosurePanel(o?: DisclosurePanelOptions): ViewStyle {
  return {
    paddingStart: o?.start ?? 0,
    paddingEnd: o?.end ?? 0,
    paddingBottom: controlSize.padding + 6,
    gap: o?.gap ?? 6,
  };
}
